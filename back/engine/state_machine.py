"""
KebaCode CCC — Machine à États Finis (§5, §6 CDC).
Pilote les transitions entre S0 et S14 (+ SF Mode Formateur).
Journalise chaque transition dans la table Evenement (immuable).
"""
from django.utils import timezone
from dataclasses import dataclass


# ---------------------------------------------------------------------------
# Définition des états et transitions autorisées (§5 CDC)
# ---------------------------------------------------------------------------

TRANSITIONS = {
    'S0':  ['S1'],
    'S1':  ['S2', 'SF'],
    'S2':  ['S3'],
    'S3':  ['S4', 'S5'],   # S4 nouveau profil, S5 reprise session
    'S4':  ['S5'],
    'S5':  ['S6'],
    'S6':  ['S7', 'S5'],   # S7 si valide, S5 si invalide
    'S7':  ['S8'],
    'S8':  ['S9'],
    'S9':  ['S10'],
    'S10': ['S11'],
    'S11': ['S12'],
    'S12': ['S13'],
    'S13': ['S14'],
    'S14': ['S1'],
    'SF':  ['S1'],
}

ETATS_VALIDES = set(TRANSITIONS.keys())


@dataclass
class EvenementTransition:
    etat_depart: str
    etat_arrivee: str
    declencheur: str


class TransitionError(Exception):
    pass


class StateMachine:
    """
    Moteur d'états KebaCode CCC.
    Associé à une session Django (core.Session).
    """

    def __init__(self, session):
        """session : instance core.models.Session."""
        self.session = session

    @property
    def etat(self) -> str:
        return self.session.etat_courant

    def peut_transiter(self, etat_cible: str) -> bool:
        """Vérifie si la transition est autorisée depuis l'état courant."""
        return etat_cible in TRANSITIONS.get(self.etat, [])

    def transiter(self, etat_cible: str, declencheur: str = '') -> EvenementTransition:
        """
        Effectue la transition vers `etat_cible`.
        Journalise dans Evenement.
        Lève TransitionError si non autorisée.
        """
        if etat_cible not in ETATS_VALIDES:
            raise TransitionError(f"État inconnu : '{etat_cible}'")
        if not self.peut_transiter(etat_cible):
            raise TransitionError(
                f"Transition interdite : {self.etat} → {etat_cible}"
            )

        depart = self.etat
        self.session.etat_courant = etat_cible
        self.session.save(update_fields=['etat_courant'])

        # Journalisation — INSERT only (§25.1 CDC)
        self._journaliser(depart, etat_cible, declencheur)

        return EvenementTransition(depart, etat_cible, declencheur)

    def terminer_session(self):
        """Marque la session comme terminée (S13 → S14)."""
        self.transiter('S14', 'completion')
        self.session.terminee = True
        self.session.date_fin = timezone.now()
        self.session.save(update_fields=['terminee', 'date_fin'])

    def sauvegarder(self):
        """Sauvegarde automatique (timeout 60s — §6.4 CDC)."""
        self.session.save()

    # ------------------------------------------------------------------

    def _journaliser(self, depart: str, arrivee: str, declencheur: str):
        """Crée un enregistrement Evenement immuable."""
        try:
            from core.models import Evenement
            Evenement.objects.create(
                session=self.session,
                etat_depart=depart,
                etat_arrivee=arrivee,
                declencheur=declencheur[:200] if declencheur else '',
            )
        except Exception:
            pass  # Journalisation non bloquante

    # ------------------------------------------------------------------
    # Helpers état courant
    # ------------------------------------------------------------------

    def est_en_questionnaire(self) -> bool:
        return self.etat in ('S5', 'S6', 'S7', 'S8', 'S9')

    def est_complete(self) -> bool:
        return self.session.terminee

    def __repr__(self):
        return f"StateMachine(session={self.session.id}, etat={self.etat})"
