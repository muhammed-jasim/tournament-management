from django.db import models
import uuid

class Tournament(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    location = models.CharField(max_length=255, blank=True, null=True)
    start_date = models.DateField(blank=True, null=True)
    end_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=50, default='upcoming')
    win_points = models.IntegerField(default=3)
    draw_points = models.IntegerField(default=1)

    def __str__(self):
        return self.name

class Team(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    logo_url = models.URLField(blank=True, null=True)
    manager_name = models.CharField(max_length=255, blank=True, null=True)
    tournament = models.ForeignKey(Tournament, on_delete=models.CASCADE, related_name='teams')

    def __str__(self):
        return self.name

class Player(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    jersey_number = models.IntegerField(blank=True, null=True)
    position = models.CharField(max_length=100, blank=True, null=True)
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='players')

    def __str__(self):
        return self.name

class Match(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tournament = models.ForeignKey(Tournament, on_delete=models.CASCADE, related_name='matches')
    home_team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='home_matches')
    away_team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='away_matches')
    home_score = models.IntegerField(default=0)
    away_score = models.IntegerField(default=0)
    scheduled_at = models.DateTimeField(blank=True, null=True)
    status = models.CharField(max_length=50, default='scheduled')

    def __str__(self):
        return f"{self.home_team.name} vs {self.away_team.name}"

class MatchEvent(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    match = models.ForeignKey(Match, on_delete=models.CASCADE, related_name='events')
    type = models.CharField(max_length=50) # goal, yellow_card, red_card, substitution
    minute = models.IntegerField(blank=True, null=True)
    primary_player = models.ForeignKey(Player, on_delete=models.SET_NULL, null=True, blank=True, related_name='primary_events')
    secondary_player = models.ForeignKey(Player, on_delete=models.SET_NULL, null=True, blank=True, related_name='secondary_events')
    metadata = models.JSONField(blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    team = models.CharField(max_length=10, blank=True, null=True) # home or away

    def __str__(self):
        return f"{self.type} at {self.minute}'"

class Vote(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.CharField(max_length=255) # could be session ID or phone number
    match = models.ForeignKey(Match, on_delete=models.CASCADE, related_name='votes')
    player = models.ForeignKey(Player, on_delete=models.CASCADE, related_name='votes_received')
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user_id', 'match') # One vote per user per match

    def __str__(self):
        return f"Vote for {self.player.name} in {self.match}"
