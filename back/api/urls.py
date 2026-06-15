"""
KebaCode CCC — Routes API REST (§24 CDC).
13 endpoints : sessions publiques + mode formateur (JWT).
"""
from django.urls import path
from api import views

urlpatterns = [
    # --- Redirection vers la documentation ---
    path('', views.red_home, name='api-home'),


    # --- Sessions publiques (X-Session-Id) ---
    path('session/create',          views.SessionCreateView.as_view(),    name='session-create'),
    path('session/<uuid:pk>',       views.SessionDetailView.as_view(),    name='session-detail'),
    path('session/<uuid:pk>/answer',views.SessionAnswerView.as_view(),    name='session-answer'),
    path('recommendation/<uuid:session_id>', views.RecommendationView.as_view(), name='recommendation'),

    # --- Authentification formateur ---
    path('auth/login',              views.FormateurLoginView.as_view(),   name='auth-login'),

    # --- Mode Formateur (JWT requis) ---
    path('command/parse',           views.CommandParseView.as_view(),     name='command-parse'),
    path('command/predict',         views.CommandPredictView.as_view(),   name='command-predict'),
    path('question',                views.QuestionCreateView.as_view(),   name='question-create'),
    path('question/<int:pk>',       views.QuestionUpdateView.as_view(),   name='question-update'),
    path('stats/campaign/<uuid:pk>',views.StatsCampaignView.as_view(),   name='stats-campaign'),
    path('stats/dashboard',         views.StatsDashboardView.as_view(),  name='stats-dashboard'),
    path('export/campaign/<uuid:pk>',views.ExportCampaignView.as_view(), name='export-campaign'),
]
