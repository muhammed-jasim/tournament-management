from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import Tournament, Team, Player, Match, MatchEvent
from .serializers import TournamentSerializer, TeamSerializer, PlayerSerializer, MatchSerializer, MatchEventSerializer

class TournamentViewSet(viewsets.ModelViewSet):
    queryset = Tournament.objects.all()
    serializer_class = TournamentSerializer

    @action(detail=True, methods=['post'])
    def generate_fixtures(self, request, pk=None):
        tournament = self.get_object()
        teams = list(tournament.teams.all())
        if len(teams) < 2:
            return Response({'error': 'Need at least 2 teams'}, status=400)
            
        # Clear existing scheduled matches if requested
        if request.data.get('clear_existing'):
            tournament.matches.filter(status='scheduled').delete()
            
        created_matches = []
        for i in range(len(teams)):
            for j in range(i + 1, len(teams)):
                m = Match.objects.create(
                    tournament=tournament,
                    home_team=teams[i],
                    away_team=teams[j],
                    status='scheduled'
                )
                created_matches.append(m)
                
        return Response({'message': f'{len(created_matches)} matches generated'})

    @action(detail=True, methods=['get'])
    def points_table(self, request, pk=None):
        tournament = self.get_object()
        matches = tournament.matches.filter(status='finished')
        
        table = {}
        for team in tournament.teams.all():
            table[team.id] = {
                'id': team.id, 'name': team.name, 'logo_url': team.logo_url,
                'p': 0, 'w': 0, 'd': 0, 'l': 0, 'gf': 0, 'ga': 0, 'gd': 0, 'pts': 0
            }
            
        for match in matches:
            t1, t2 = match.home_team.id, match.away_team.id
            table[t1]['p'] += 1
            table[t2]['p'] += 1
            table[t1]['gf'] += match.home_score
            table[t1]['ga'] += match.away_score
            table[t2]['gf'] += match.away_score
            table[t2]['ga'] += match.home_score
            table[t1]['gd'] = table[t1]['gf'] - table[t1]['ga']
            table[t2]['gd'] = table[t2]['gf'] - table[t2]['ga']
            
            if match.home_score > match.away_score:
                table[t1]['w'] += 1
                table[t1]['pts'] += tournament.win_points
                table[t2]['l'] += 1
            elif match.home_score < match.away_score:
                table[t2]['w'] += 1
                table[t2]['pts'] += tournament.win_points
                table[t1]['l'] += 1
            else:
                table[t1]['d'] += 1
                table[t2]['d'] += 1
                table[t1]['pts'] += tournament.draw_points
                table[t2]['pts'] += tournament.draw_points

        # Sort by points, then goal difference, then goals for
        sorted_table = sorted(table.values(), key=lambda x: (x['pts'], x['gd'], x['gf']), reverse=True)
        return Response(sorted_table)

    @action(detail=True, methods=['get'])
    def top_scorers(self, request, pk=None):
        tournament = self.get_object()
        goals = MatchEvent.objects.filter(match__tournament=tournament, type='goal', primary_player__isnull=False)
        
        scorers = {}
        for goal in goals:
            pid = str(goal.primary_player.id)
            if pid not in scorers:
                scorers[pid] = {
                    'id': pid,
                    'name': goal.primary_player.name,
                    'team': goal.primary_player.team.name,
                    'goals': 0
                }
            scorers[pid]['goals'] += 1
            
        sorted_scorers = sorted(scorers.values(), key=lambda x: x['goals'], reverse=True)
        return Response(sorted_scorers[:10]) # Top 10

class TeamViewSet(viewsets.ModelViewSet):
    queryset = Team.objects.all()
    serializer_class = TeamSerializer

class PlayerViewSet(viewsets.ModelViewSet):
    queryset = Player.objects.all()
    serializer_class = PlayerSerializer

class MatchViewSet(viewsets.ModelViewSet):
    queryset = Match.objects.all()
    serializer_class = MatchSerializer

    @action(detail=True, methods=['post'])
    def events(self, request, pk=None):
        match = self.get_object()
        event_type = request.data.get('type')
        team_str = request.data.get('team')
        minute = request.data.get('minute')
        primary_player_id = request.data.get('primary_player_id')

        event = MatchEvent.objects.create(
            match=match,
            type=event_type,
            team=team_str,
            minute=minute,
            primary_player_id=primary_player_id
        )

        if event_type == 'goal':
            if team_str == 'home':
                match.home_score += 1
            elif team_str == 'away':
                match.away_score += 1
            match.save()

        # Re-fetch for full serialization
        match.refresh_from_db()
        event_data = MatchEventSerializer(event).data

        # Broadcast via Channels
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            f"match_{match.id}",
            {
                "type": "match_update",
                "event_type": "new_event",
                "payload": {
                    **event_data,
                    "team": team_str
                }
            }
        )

        return Response(event_data, status=status.HTTP_201_CREATED)
