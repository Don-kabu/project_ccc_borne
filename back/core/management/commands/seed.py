"""
Commande Django : python manage.py seed
Insère les données de test initiales (§26.1 CDC) :
  - 5 villes RDC
  - 3 parcours CCC
  - 2 formateurs
  - 1 campagne
  - 10 questions (cybersécurité, mdp, réseaux)
"""
from django.core.management.base import BaseCommand
from django.contrib.auth.hashers import make_password
from core.models import Ville, Parcours, Formateur, Campagne, Question


VILLES = [
    {"nom": "Kinshasa", "province": "Kinshasa", "region": "Ouest"},
    {"nom": "Lubumbashi", "province": "Haut-Katanga", "region": "Sud-Est"},
    {"nom": "Goma", "province": "Nord-Kivu", "region": "Est"},
    {"nom": "Bukavu", "province": "Sud-Kivu", "region": "Est"},
    {"nom": "Mbuji-Mayi", "province": "Kasaï-Oriental", "region": "Centre"},
]

PARCOURS = [
    {
        "code": "DECOUVERTE",
        "nom": "Parcours Découverte numérique",
        "description": "Introduction aux bases d'Internet et du numérique pour les plus jeunes.",
    },
    {
        "code": "CYBERSEC",
        "nom": "Parcours Cybersécurité",
        "description": "Comprendre les risques en ligne et les bonnes pratiques de sécurité.",
    },
    {
        "code": "SCRATCH",
        "nom": "Parcours Scratch avancé",
        "description": "Apprendre à coder avec Scratch, puis passer à Python.",
    },
    {
        "code": "PYTHON",
        "nom": "Parcours Python débutant",
        "description": "Initiation à la programmation Python.",
    },
    {
        "code": "MENTOR",
        "nom": "Parcours Mentor Junior CCC",
        "description": "Devenir encadreur junior pour aider les plus jeunes.",
    },
]

QUESTIONS = [
    {
        "texte_fr": "As-tu un téléphone portable ou une tablette ?",
        "texte_en": "Do you have a mobile phone or tablet?",
        "categorie": "equipement",
        "niveau_min": 0, "niveau_max": 120,
        "type": "fermee", "poids": 5, "ordre": 1,
    },
    {
        "texte_fr": "Est-ce que tu utilises Internet ?",
        "texte_en": "Do you use the Internet?",
        "categorie": "internet",
        "niveau_min": 0, "niveau_max": 120,
        "type": "fermee", "poids": 5, "ordre": 2,
    },
    {
        "texte_fr": "As-tu un compte sur un réseau social (Facebook, TikTok, Instagram…) ?",
        "texte_en": "Do you have a social media account?",
        "categorie": "reseaux",
        "niveau_min": 8, "niveau_max": 120,
        "type": "fermee", "poids": 10, "ordre": 3,
    },
    {
        "texte_fr": "Partages-tu ton mot de passe avec tes amis ou ta famille ?",
        "texte_en": "Do you share your password with friends or family?",
        "categorie": "mdp",
        "niveau_min": 0, "niveau_max": 120,
        "type": "fermee", "poids": 20, "ordre": 4,
    },
    {
        "texte_fr": "Sais-tu ce qu'est un virus informatique ou un logiciel malveillant ?",
        "texte_en": "Do you know what a computer virus or malware is?",
        "categorie": "cybersécurité",
        "niveau_min": 10, "niveau_max": 120,
        "type": "fermee", "poids": 10, "ordre": 5,
    },
    {
        "texte_fr": "As-tu déjà reçu un message d'un inconnu qui te demandait des informations personnelles ?",
        "texte_en": "Have you ever received a message from a stranger asking for personal information?",
        "categorie": "cybersécurité",
        "niveau_min": 8, "niveau_max": 120,
        "type": "fermee", "poids": 25, "ordre": 6,
    },
    {
        "texte_fr": "Connais-tu Scratch ou un autre outil de programmation pour les jeunes ?",
        "texte_en": "Do you know Scratch or any other coding tool for young people?",
        "categorie": "codage",
        "niveau_min": 0, "niveau_max": 120,
        "type": "fermee", "poids": 5, "ordre": 7,
    },
    {
        "texte_fr": "Voudrais-tu apprendre à coder en Python ?",
        "texte_en": "Would you like to learn Python programming?",
        "categorie": "codage",
        "niveau_min": 12, "niveau_max": 120,
        "type": "fermee", "poids": 5, "ordre": 8,
    },
    {
        "texte_fr": "As-tu déjà aidé quelqu'un d'autre à utiliser un ordinateur ou un téléphone ?",
        "texte_en": "Have you ever helped someone else use a computer or phone?",
        "categorie": "mentor",
        "niveau_min": 13, "niveau_max": 120,
        "type": "fermee", "poids": 5, "ordre": 9,
    },
    {
        "texte_fr": "En quelques mots, que fais-tu le plus souvent sur Internet ?",
        "texte_en": "In a few words, what do you do most often on the Internet?",
        "categorie": "internet",
        "niveau_min": 0, "niveau_max": 120,
        "type": "libre", "poids": 10, "ordre": 10,
    },
]


class Command(BaseCommand):
    help = "Insère les données de test initiales (§26.1 CDC)"

    def handle(self, *args, **options):
        self._seed_villes()
        self._seed_parcours()
        self._seed_formateurs()
        self._seed_campagne()
        self._seed_questions()
        self.stdout.write(self.style.SUCCESS("Seed termine avec succes."))

    def _seed_villes(self):
        for data in VILLES:
            Ville.objects.get_or_create(nom=data["nom"], defaults=data)
        self.stdout.write(f"  [OK] {len(VILLES)} villes")

    def _seed_parcours(self):
        for data in PARCOURS:
            Parcours.objects.get_or_create(code=data["code"], defaults=data)
        self.stdout.write(f"  [OK] {len(PARCOURS)} parcours")

    def _seed_formateurs(self):
        formateurs = [
            {"login": "admin_ccc", "hash_mdp": make_password("Admin2026!"), "droits": "admin"},
            {"login": "formateur1", "hash_mdp": make_password("Form2026!"), "droits": "formateur"},
        ]
        for data in formateurs:
            Formateur.objects.get_or_create(login=data["login"], defaults=data)
        self.stdout.write(f"  [OK] {len(formateurs)} formateurs")

    def _seed_campagne(self):
        formateur = Formateur.objects.filter(login="admin_ccc").first()
        Campagne.objects.get_or_create(
            nom="Campagne Pilote Kinshasa 2026",
            defaults={
                "formateur": formateur,
                "lieu": "Kinshasa",
                "active": True,
            }
        )
        self.stdout.write("  [OK] 1 campagne")

    def _seed_questions(self):
        for data in QUESTIONS:
            Question.objects.get_or_create(ordre=data["ordre"], defaults=data)
        self.stdout.write(f"  [OK] {len(QUESTIONS)} questions")
