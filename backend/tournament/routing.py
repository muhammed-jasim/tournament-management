from django.urls import re_path

from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/matches/(?P<match_id>[a-f0-9\-]+)/$', consumers.MatchConsumer.as_asgi()),
]
