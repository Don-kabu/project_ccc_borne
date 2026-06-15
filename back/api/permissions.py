"""
Permissions personnalisées KebaCode CCC.
- SessionIdPermission : valide l'en-tête X-Session-Id (mode public)
- IsFormateur : JWT requis pour le mode formateur
"""
from rest_framework.permissions import BasePermission
from core.models import Session


class IsFormateur(BasePermission):
    """JWT valide requis (formateur uniquement)."""
    message = "Authentification formateur requise."

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated
        )


class HasValidSession(BasePermission):
    """
    L'en-tête X-Session-Id doit pointer vers une session existante.
    Injecte request.kebacode_session si valide.
    """
    message = "X-Session-Id manquant ou session introuvable."

    def has_permission(self, request, view):
        session_id = request.META.get('HTTP_X_SESSION_ID')
        if not session_id:
            return True  # Optionnel pour les endpoints de création
        try:
            request.kebacode_session = Session.objects.get(pk=session_id)
            return True
        except (Session.DoesNotExist, Exception):
            return False
