"""
KebaCode CCC — Modèles de la base de données relationnelle (§14 CDC).
12 tables : Utilisateur, Session, Question, Reponse, Recommandation,
            Erreur, Commande, Evenement, Ville, Formateur, Campagne, Parcours.
"""
import uuid
from django.db import models
from django.contrib.auth.hashers import make_password


# ---------------------------------------------------------------------------
# Référentiels
# ---------------------------------------------------------------------------

class Ville(models.Model):
    """Référentiel géographique RDC."""
    nom = models.CharField(max_length=100)
    province = models.CharField(max_length=100, blank=True)
    region = models.CharField(max_length=100, blank=True)

    class Meta:
        db_table = 'ville'
        ordering = ['nom']

    def __str__(self):
        return self.nom


class Parcours(models.Model):
    """Parcours CCC proposés en recommandation (§12.3 CDC)."""
    code = models.CharField(max_length=50, unique=True)
    nom = models.CharField(max_length=200)
    description = models.TextField(blank=True)

    class Meta:
        db_table = 'parcours'

    def __str__(self):
        return self.nom


# ---------------------------------------------------------------------------
# Utilisateurs & Formateurs
# ---------------------------------------------------------------------------

class Utilisateur(models.Model):
    """Participant public (enfant/ado/parent). §14 CDC."""

    SEXE_CHOICES = [('M', 'Masculin'), ('F', 'Féminin'), ('A', 'Autre'), ('NR', 'Non renseigné')]
    NIVEAU_CHOICES = [
        ('primaire', 'Primaire'),
        ('secondaire', 'Secondaire'),
        ('universite', 'Université'),
        ('autre', 'Autre'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100, blank=True, null=True)
    age = models.SmallIntegerField(null=True, blank=True)
    sexe = models.CharField(max_length=2, choices=SEXE_CHOICES, default='NR')
    niveau_scolaire = models.CharField(max_length=50, choices=NIVEAU_CHOICES, default='autre')
    etablissement = models.CharField(max_length=200, blank=True, null=True)
    ville = models.ForeignKey(Ville, on_delete=models.SET_NULL, null=True, blank=True)
    langue_preferee = models.CharField(max_length=5, default='fr')
    date_creation = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'utilisateur'
        constraints = [
            models.CheckConstraint(
                condition=models.Q(age__isnull=True) | (models.Q(age__gt=0) & models.Q(age__lt=121)),
                name='age_valid_range'
            )
        ]

    def __str__(self):
        return f"{self.nom} ({self.age} ans)"


class Formateur(models.Model):
    """Encadreur CCC — accès Mode Formateur via JWT. §23.2 CDC."""

    DROITS_CHOICES = [('admin', 'Administrateur'), ('formateur', 'Formateur')]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    login = models.CharField(max_length=100, unique=True)
    hash_mdp = models.CharField(max_length=255)
    droits = models.CharField(max_length=20, choices=DROITS_CHOICES, default='formateur')
    derniere_connexion = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'formateur'

    def set_password(self, raw_password):
        self.hash_mdp = make_password(raw_password)

    def __str__(self):
        return self.login


# ---------------------------------------------------------------------------
# Campagnes
# ---------------------------------------------------------------------------

class Campagne(models.Model):
    """Campagne de sensibilisation organisée par un formateur. §14 CDC."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    nom = models.CharField(max_length=200)
    formateur = models.ForeignKey(Formateur, on_delete=models.SET_NULL, null=True)
    lieu = models.CharField(max_length=200, blank=True)
    date_debut = models.DateField(null=True, blank=True)
    date_fin = models.DateField(null=True, blank=True)
    active = models.BooleanField(default=True)

    class Meta:
        db_table = 'campagne'

    def __str__(self):
        return self.nom


# ---------------------------------------------------------------------------
# Questions
# ---------------------------------------------------------------------------

class Question(models.Model):
    """Question du questionnaire adaptatif. §14 CDC."""

    TYPE_CHOICES = [('fermee', 'Fermée'), ('libre', 'Libre'), ('echelle', 'Échelle')]

    texte_fr = models.TextField()
    texte_en = models.TextField(blank=True, null=True)
    texte_ln = models.TextField(blank=True, null=True)
    texte_sw = models.TextField(blank=True, null=True)
    categorie = models.CharField(max_length=50)
    niveau_min = models.SmallIntegerField(default=0)
    niveau_max = models.SmallIntegerField(default=120)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES, default='libre')
    poids = models.SmallIntegerField(default=10)
    active = models.BooleanField(default=True)
    ordre = models.SmallIntegerField(default=0)

    class Meta:
        db_table = 'question'
        ordering = ['ordre']

    def __str__(self):
        return f"Q{self.id}: {self.texte_fr[:60]}"


# ---------------------------------------------------------------------------
# Sessions
# ---------------------------------------------------------------------------

class Session(models.Model):
    """Session utilisateur — cœur du moteur d'états. §14, §23 CDC."""

    ETAT_CHOICES = [
        ('S0', 'Initialisation'), ('S1', 'Accueil'), ('S2', 'Identification'),
        ('S3', 'Session'), ('S4', 'Profil'), ('S5', 'Questionnaire'),
        ('S6', 'Validation réponse'), ('S7', 'Analyse lexicale'),
        ('S8', 'Analyse syntaxique'), ('S9', 'Analyse sémantique'),
        ('S10', 'Évaluation'), ('S11', 'Recommandation'),
        ('S12', 'Résultats'), ('S13', 'Archivage'), ('S14', 'Fin session'),
        ('SF', 'Mode Formateur'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    utilisateur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE)
    campagne = models.ForeignKey(Campagne, on_delete=models.SET_NULL, null=True, blank=True)
    etat_courant = models.CharField(max_length=10, choices=ETAT_CHOICES, default='S1')
    question_courante = models.ForeignKey(
        Question, on_delete=models.SET_NULL, null=True, blank=True, related_name='sessions_courantes'
    )
    score = models.SmallIntegerField(default=0)
    date_debut = models.DateTimeField(auto_now_add=True)
    date_fin = models.DateTimeField(null=True, blank=True)
    terminee = models.BooleanField(default=False)
    langue = models.CharField(max_length=5, default='fr')

    class Meta:
        db_table = 'session'

    def __str__(self):
        return f"Session {self.id} — {self.utilisateur.nom} [{self.etat_courant}]"


# ---------------------------------------------------------------------------
# Réponses
# ---------------------------------------------------------------------------

class Reponse(models.Model):
    """Réponse d'un utilisateur à une question. §14 CDC."""

    CATEGORIE_CHOICES = [
        ('SEM_SAFE', 'Comportement sécurisé'),
        ('SEM_RISK', 'Comportement risqué'),
        ('SEM_UNKN', 'Méconnaissance'),
        ('SEM_NEUT', 'Comportement neutre'),
        ('SEM_ALERT', "Signal d'alerte"),
    ]

    session = models.ForeignKey(Session, on_delete=models.CASCADE, related_name='reponses')
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
    contenu_brut = models.TextField()
    tokens = models.JSONField(null=True, blank=True)
    categorie_semantique = models.CharField(max_length=20, choices=CATEGORIE_CHOICES, null=True, blank=True)
    score_reponse = models.SmallIntegerField(default=0)
    horodatage = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'reponse'

    def __str__(self):
        return f"Réponse {self.id} — {self.categorie_semantique}"


# ---------------------------------------------------------------------------
# Recommandation
# ---------------------------------------------------------------------------

class Recommandation(models.Model):
    """Recommandation générée pour une session. §12.3 CDC."""
    session = models.ForeignKey(Session, on_delete=models.CASCADE, related_name='recommandations')
    texte = models.TextField()
    niveau_risque = models.SmallIntegerField(default=0)
    parcours_ccc = models.ForeignKey(Parcours, on_delete=models.SET_NULL, null=True, blank=True)
    horodatage = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'recommandation'

    def __str__(self):
        return f"Reco session {self.session_id}"


# ---------------------------------------------------------------------------
# Journal des erreurs (§16 CDC)
# ---------------------------------------------------------------------------

class Erreur(models.Model):
    """Journal des erreurs de saisie (Levenshtein, tokens inconnus). §16 CDC."""

    TYPE_CHOICES = [
        ('LEXICAL', 'Token inconnu'), ('SYNTAXIQUE', 'Erreur grammaticale'),
        ('SEMANTIQUE', 'Sens ambigu'), ('INACTIVITY', 'Timeout'),
    ]

    session = models.ForeignKey(Session, on_delete=models.CASCADE, null=True, blank=True)
    type_erreur = models.CharField(max_length=20, choices=TYPE_CHOICES)
    texte_saisi = models.TextField()
    correction = models.TextField(blank=True)
    distance = models.SmallIntegerField(null=True, blank=True)
    etat = models.CharField(max_length=10, blank=True)
    horodatage = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'erreur'

    def __str__(self):
        return f"Erreur {self.type_erreur} — '{self.texte_saisi}'"


# ---------------------------------------------------------------------------
# Commandes formateur (§14 CDC)
# ---------------------------------------------------------------------------

class Commande(models.Model):
    """Commandes saisies en Mode Formateur. §14 CDC."""
    session = models.ForeignKey(Session, on_delete=models.CASCADE, null=True, blank=True)
    texte_brut = models.TextField()
    tokens = models.JSONField(null=True, blank=True)
    action_executee = models.CharField(max_length=100, blank=True)
    succes = models.BooleanField(default=False)
    horodatage = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'commande'

    def __str__(self):
        return f"Commande '{self.action_executee}' — {'OK' if self.succes else 'ERREUR'}"


# ---------------------------------------------------------------------------
# Journal des événements / transitions d'état (§25.1 CDC — immuable)
# ---------------------------------------------------------------------------

class Evenement(models.Model):
    """Transitions d'état — immuable (INSERT only, jamais UPDATE). §25.1 CDC."""
    session = models.ForeignKey(Session, on_delete=models.CASCADE, null=True, blank=True)
    etat_depart = models.CharField(max_length=10)
    etat_arrivee = models.CharField(max_length=10)
    declencheur = models.CharField(max_length=200, blank=True)
    horodatage = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'evenement'

    def save(self, *args, **kwargs):
        if self.pk:
            raise ValueError("Evenement est immuable — aucune modification autorisée.")
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.etat_depart} → {self.etat_arrivee}"
