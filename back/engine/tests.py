"""Tests unitaires — Corrector, Semantic, Scorer, Recommender, StateMachine."""
import uuid
from django.test import TestCase
from engine.corrector import Corrector, levenshtein
from engine.semantic import SemanticAnalyzer
from engine.scorer import Scorer, calculer_niveau
from engine.recommender import Recommender
from engine.state_machine import StateMachine, TransitionError
from core.models import Utilisateur, Session


# ---------------------------------------------------------------------------
# Levenshtein
# ---------------------------------------------------------------------------

class TestLevenshtein(TestCase):

    def test_identiques(self):
        self.assertEqual(levenshtein("afficher", "afficher"), 0)

    def test_substitution(self):
        self.assertEqual(levenshtein("stat", "star"), 1)

    def test_insertion(self):
        self.assertEqual(levenshtein("afficher", "affcher"), 1)

    def test_vide(self):
        self.assertEqual(levenshtein("", "abc"), 3)

    def test_stat_statistiques(self):
        # "stat" vs "statistiques" — distance > 4 → N4
        d = levenshtein("stat", "statistiques")
        self.assertGreater(d, 4)


# ---------------------------------------------------------------------------
# Corrector
# ---------------------------------------------------------------------------

class TestCorrector(TestCase):

    def setUp(self):
        self.c = Corrector()

    def test_exact_n0(self):
        r = self.c.corriger("afficher")
        self.assertEqual(r.niveau, 0)

    def test_abreviation_n2(self):
        r = self.c.corriger("stat")
        self.assertEqual(r.niveau, 2)
        self.assertEqual(r.correction, "statistiques")

    def test_prefixe_n1(self):
        # 'aff' est dans ABREVIATIONS → niveau 2, ou préfixe → niveau 1/3
        r = self.c.corriger("aff")
        self.assertIn(r.niveau, (1, 2, 3))
        self.assertTrue(r.correction in ("afficher",) or "afficher" in r.candidats)

    def test_levenshtein_proche_n2(self):
        r = self.c.corriger("affcher")   # distance 1
        self.assertLessEqual(r.niveau, 3)

    def test_inconnu_n4(self):
        r = self.c.corriger("xyzabcdefgh")
        self.assertEqual(r.niveau, 4)


# ---------------------------------------------------------------------------
# SemanticAnalyzer
# ---------------------------------------------------------------------------

class TestSemanticAnalyzer(TestCase):

    def setUp(self):
        from nlp.lexer import Lexer
        self.lexer = Lexer()
        self.sem = SemanticAnalyzer()

    def _tokens(self, texte):
        return self.lexer.analyser(texte, mode='A')

    def test_safe(self):
        tokens = self._tokens("je ne partage jamais mon mot de passe")
        r = self.sem.analyser(tokens, "je ne partage jamais mon mot de passe")
        self.assertEqual(r.categorie, 'SEM_SAFE')

    def test_risk(self):
        tokens = self._tokens("je partage mon mot de passe avec mes amis")
        r = self.sem.analyser(tokens, "je partage mon mot de passe avec mes amis")
        self.assertEqual(r.categorie, 'SEM_RISK')

    def test_oui_mdp_is_risk(self):
        r = self.sem.appliquer_oui_non('OUI', 'mdp')
        self.assertEqual(r.categorie, 'SEM_RISK')

    def test_non_mdp_is_safe(self):
        r = self.sem.appliquer_oui_non('NON', 'mdp')
        self.assertEqual(r.categorie, 'SEM_SAFE')

    def test_confiance_llm_requis(self):
        tokens = self._tokens("je ne sais pas trop")
        r = self.sem.analyser(tokens, "je ne sais pas trop")
        # Confiance basse → llm_requis possible
        self.assertIn(r.categorie, ('SEM_NEUT', 'SEM_SAFE', 'SEM_UNKN'))


# ---------------------------------------------------------------------------
# Scorer
# ---------------------------------------------------------------------------

class TestScorer(TestCase):

    def setUp(self):
        self.scorer = Scorer()

    def test_score_vide_est_faible(self):
        niveau = self.scorer.calculer([])
        self.assertEqual(niveau.niveau, 'faible')

    def test_score_risque_eleve(self):
        reponses = [
            {'categorie_semantique': 'SEM_RISK',  'poids': 20},
            {'categorie_semantique': 'SEM_ALERT', 'poids': 20},
            {'categorie_semantique': 'SEM_RISK',  'poids': 20},
        ]
        niveau = self.scorer.calculer(reponses)
        self.assertGreater(niveau.score, 30)

    def test_score_safe_reduit(self):
        reponses = [
            {'categorie_semantique': 'SEM_SAFE', 'poids': 10},
            {'categorie_semantique': 'SEM_SAFE', 'poids': 10},
        ]
        niveau = self.scorer.calculer(reponses)
        self.assertEqual(niveau.score, 0)  # score négatif clampé à 0

    def test_calcul_contribution_alert(self):
        contrib = self.scorer.calculer_score_reponse('SEM_ALERT', 20)
        self.assertEqual(contrib, 30)

    def test_niveau_range(self):
        self.assertEqual(calculer_niveau(0).niveau, 'faible')
        self.assertEqual(calculer_niveau(50).niveau, 'moyen')
        self.assertEqual(calculer_niveau(80).niveau, 'eleve')


# ---------------------------------------------------------------------------
# Recommender
# ---------------------------------------------------------------------------

class TestRecommender(TestCase):

    def setUp(self):
        self.rec = Recommender()

    def test_cybersec_si_probleme_mdp(self):
        r = self.rec.recommander({'age': 14}, {'probleme_mdp': True})
        self.assertEqual(r.parcours_code, 'CYBERSEC')

    def test_mentor_si_age_et_aide(self):
        r = self.rec.recommander({'age': 16}, {'aide_autrui': True, 'probleme_mdp': False})
        self.assertEqual(r.parcours_code, 'MENTOR')

    def test_python_si_interesse(self):
        r = self.rec.recommander({'age': 13}, {'python_interesse': True})
        self.assertEqual(r.parcours_code, 'PYTHON')

    def test_decouverte_par_defaut(self):
        r = self.rec.recommander({'age': 8}, {})
        self.assertEqual(r.parcours_code, 'DECOUVERTE')


# ---------------------------------------------------------------------------
# StateMachine
# ---------------------------------------------------------------------------

class TestStateMachine(TestCase):

    def _creer_session(self):
        u = Utilisateur.objects.create(nom="Test", age=14, niveau_scolaire='secondaire')
        return Session.objects.create(utilisateur=u, etat_courant='S1')

    def test_transition_valide(self):
        s = self._creer_session()
        sm = StateMachine(s)
        evt = sm.transiter('S2', 'clic_accueil')
        self.assertEqual(sm.etat, 'S2')
        self.assertEqual(evt.etat_depart, 'S1')

    def test_transition_invalide(self):
        s = self._creer_session()
        sm = StateMachine(s)
        with self.assertRaises(TransitionError):
            sm.transiter('S10')  # S1 → S10 interdit

    def test_etat_inconnu(self):
        s = self._creer_session()
        sm = StateMachine(s)
        with self.assertRaises(TransitionError):
            sm.transiter('S99')

    def test_terminer_session(self):
        s = self._creer_session()
        # Amener jusqu'à S13
        sm = StateMachine(s)
        for etat in ('S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'S13'):
            sm.transiter(etat)
        sm.terminer_session()
        self.assertTrue(sm.session.terminee)
        self.assertIsNotNone(sm.session.date_fin)
