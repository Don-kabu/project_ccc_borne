"""
Tests unitaires — Lexer (§7) et Parser LL(1) (§8, §10 CDC).
5 phrases valides + 3 phrases invalides Grammaire B.
Phrases valides Grammaire A.
"""
from django.test import TestCase
from nlp.lexer import Lexer, Token, normaliser
from nlp.parser import Parser, ParseError


class TestNormalisation(TestCase):

    def test_minuscules(self):
        self.assertEqual(normaliser("AFFICHER"), "afficher")

    def test_trim(self):
        self.assertEqual(normaliser("  oui  "), "oui")

    def test_ponctuation_parasites(self):
        self.assertEqual(normaliser("oui!"), "oui")


class TestLexerGrammaireA(TestCase):

    def setUp(self):
        self.lexer = Lexer()

    def test_oui(self):
        tokens = self.lexer.analyser("oui", mode='A')
        self.assertEqual(len(tokens), 1)
        self.assertEqual(tokens[0].type, 'OUI')

    def test_non(self):
        tokens = self.lexer.analyser("non", mode='A')
        self.assertEqual(tokens[0].type, 'NON')

    def test_phrase_libre(self):
        tokens = self.lexer.analyser("je protege mon mot de passe", mode='A')
        types = [t.type for t in tokens]
        self.assertIn('MOT', types)

    def test_nombre(self):
        tokens = self.lexer.analyser("j ai 14 ans", mode='A')
        num_tokens = [t for t in tokens if t.type == 'NOMBRE']
        self.assertEqual(len(num_tokens), 1)
        self.assertEqual(num_tokens[0].valeur, '14')


class TestLexerGrammaireB(TestCase):

    def setUp(self):
        self.lexer = Lexer()

    def _types(self, texte):
        return [t.type for t in self.lexer.analyser(texte, mode='B')]

    def test_afficher_les_statistiques(self):
        self.assertEqual(self._types("afficher les statistiques"), ['ACTION', 'ART', 'OBJET'])

    def test_chercher_adolescents_de_kinshasa(self):
        self.assertEqual(
            self._types("chercher adolescents de kinshasa"),
            ['ACTION', 'OBJET', 'PREP', 'VALEUR']
        )

    def test_supprimer_question_4(self):
        self.assertEqual(self._types("supprimer question 4"), ['ACTION', 'OBJET', 'NUM'])

    def test_quitter(self):
        self.assertEqual(self._types("quitter"), ['ACTION'])

    def test_token_inconnu(self):
        tokens = self.lexer.analyser("afficher stat", mode='B')
        inconnus = [t for t in tokens if t.type == 'INCONNU']
        self.assertEqual(len(inconnus), 1)
        self.assertEqual(inconnus[0].valeur, 'stat')


class TestParserGrammaireA(TestCase):

    def setUp(self):
        self.lexer = Lexer()
        self.parser = Parser()

    def _parse(self, texte):
        tokens = self.lexer.analyser(texte, mode='A')
        return self.parser.analyser(tokens, mode='A')

    def test_oui(self):
        arbre = self._parse("oui")
        self.assertEqual(arbre.type, 'REPONSE')
        self.assertEqual(arbre.enfants[0].type, 'OUI')

    def test_non(self):
        arbre = self._parse("non")
        self.assertEqual(arbre.enfants[0].type, 'NON')

    def test_phrase_libre(self):
        arbre = self._parse("je protege mon mot de passe")
        self.assertEqual(arbre.type, 'REPONSE')


class TestParserGrammaireB_Valides(TestCase):
    """§10.1 CDC — 5 phrases valides Grammaire B."""

    def setUp(self):
        self.lexer = Lexer()
        self.parser = Parser()

    def _parse(self, texte):
        tokens = self.lexer.analyser(texte, mode='B')
        return self.parser.analyser(tokens, mode='B')

    def test_afficher_les_statistiques(self):
        arbre = self._parse("afficher les statistiques")
        self.assertEqual(arbre.type, 'COMMANDE')

    def test_lancer_enquete_cybersecurite(self):
        arbre = self._parse("lancer enquete cybersecurite")
        self.assertEqual(arbre.type, 'COMMANDE')

    def test_chercher_adolescents_de_kinshasa(self):
        arbre = self._parse("chercher adolescents de kinshasa")
        self.assertEqual(arbre.type, 'COMMANDE')

    def test_supprimer_question_4(self):
        arbre = self._parse("supprimer question 4")
        self.assertEqual(arbre.type, 'COMMANDE')

    def test_quitter(self):
        arbre = self._parse("quitter")
        self.assertEqual(arbre.type, 'COMMANDE')


class TestParserGrammaireB_Invalides(TestCase):
    """§10.2 CDC — 3 phrases invalides Grammaire B."""

    def setUp(self):
        self.lexer = Lexer()
        self.parser = Parser()

    def _parse(self, texte):
        tokens = self.lexer.analyser(texte, mode='B')
        return self.parser.analyser(tokens, mode='B')

    def test_ordre_inverse(self):
        """'statistiques afficher' — OBJET avant ACTION."""
        with self.assertRaises(ParseError):
            self._parse("statistiques afficher")

    def test_token_inconnu(self):
        """'afficher stat' — INCONNU declenche ParseError."""
        with self.assertRaises(ParseError):
            self._parse("afficher stat")

    def test_objet_manquant(self):
        """'lancer de kinshasa' — PREP sans OBJET."""
        with self.assertRaises(ParseError):
            self._parse("lancer de kinshasa")
