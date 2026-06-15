"""
KebaCode CCC — Module LLM DeepSeek (§13 CDC).
Remplace Ollama+Mistral du CDC par l'API DeepSeek.

Fonctions autorisées (§13.1 CDC) :
  - Traduction vers les 6 langues supportées
  - Reformulation simplifiée pour enfant/ado (timeout 40s)
  - Explication d'un concept numérique
  - Synthèse sémantique pour réponses ambiguës (confiance < 70%)

Fonctions INTERDITES (§13.2 CDC) — jamais déléguées au LLM :
  - Tokenisation (Lexer)
  - Validation grammaticale (Parser LL1)
  - Catégorie sémantique principale (SemanticAnalyzer)
  - Calcul du score (Scorer)
  - Transitions d'état (StateMachine)
"""
import requests
from django.conf import settings

# Timeout LLM : 5 secondes (§13.3 CDC)
LLM_TIMEOUT = getattr(settings, 'DEEPSEEK_TIMEOUT', 5)
LLM_API_KEY  = getattr(settings, 'DEEPSEEK_API_KEY', '')
LLM_BASE_URL = getattr(settings, 'DEEPSEEK_BASE_URL', 'https://api.deepseek.com')
LLM_MODEL    = getattr(settings, 'DEEPSEEK_MODEL', 'deepseek-chat')

LANGUES = {
    'fr': 'français',
    'en': 'anglais',
    'ln': 'lingala',
    'sw': 'swahili',
    'kg': 'kikongo',
    'lua': 'tshiluba',
}


class LLMClient:
    """
    Client DeepSeek API.
    Chaque méthode a un fallback gracieux si le LLM est indisponible (§13.3 CDC).
    """

    def _appeler(self, messages: list, max_tokens: int = 300) -> str | None:
        """Appel HTTP à l'API DeepSeek. Retourne None si timeout ou erreur."""
        if not LLM_API_KEY or LLM_API_KEY == 'your-deepseek-api-key':
            return None  # Clé non configurée → mode dégradé

        try:
            resp = requests.post(
                f"{LLM_BASE_URL}/v1/chat/completions",
                headers={
                    'Authorization': f'Bearer {LLM_API_KEY}',
                    'Content-Type': 'application/json',
                },
                json={
                    'model': LLM_MODEL,
                    'messages': messages,
                    'max_tokens': max_tokens,
                    'temperature': 0.3,
                },
                timeout=LLM_TIMEOUT,
            )
            resp.raise_for_status()
            return resp.json()['choices'][0]['message']['content'].strip()
        except (requests.Timeout, requests.RequestException, KeyError, IndexError):
            return None  # Le système continue sans LLM (§13.3 CDC)

    # ------------------------------------------------------------------
    # Traduction (§13.1 CDC)
    # ------------------------------------------------------------------

    def traduire(self, texte: str, langue_cible: str) -> str:
        """
        Traduit `texte` vers `langue_cible` (code ISO : fr, en, ln, sw, kg, lua).
        Fallback : retourne le texte original.
        """
        if langue_cible == 'fr':
            return texte

        nom_langue = LANGUES.get(langue_cible, langue_cible)
        resultat = self._appeler([
            {
                'role': 'system',
                'content': (
                    f"Tu es un traducteur. Traduis le texte suivant en {nom_langue}. "
                    f"Réponds uniquement avec la traduction, sans explication."
                ),
            },
            {'role': 'user', 'content': texte},
        ], max_tokens=200)

        return resultat or texte  # Fallback : texte original

    # ------------------------------------------------------------------
    # Reformulation (§13.1 CDC — inactivité 40s)
    # ------------------------------------------------------------------

    def reformuler(self, question: str, profil_age: int) -> str:
        """
        Simplifie `question` selon l'âge du participant.
        Fallback : retourne la question originale.
        """
        if profil_age < 10:
            niveau = "un enfant de 8 ans"
        elif profil_age < 15:
            niveau = "un adolescent de 12 ans"
        else:
            niveau = "un jeune adulte"

        resultat = self._appeler([
            {
                'role': 'system',
                'content': (
                    f"Reformule cette question pour {niveau}, en français simple et bienveillant. "
                    f"La question porte sur les habitudes numériques. "
                    f"Réponds uniquement avec la question reformulée."
                ),
            },
            {'role': 'user', 'content': question},
        ], max_tokens=150)

        return resultat or question

    # ------------------------------------------------------------------
    # Synthèse sémantique (§13.1 CDC — confiance < 70%)
    # ------------------------------------------------------------------

    def analyser_semantique(self, texte: str) -> dict:
        """
        Analyse sémantique pour les réponses ambiguës (confiance < 70%).
        Retourne {'categorie': ..., 'confiance': ..., 'explication': ...}.
        Fallback : SEM_NEUT avec confiance 50.
        """
        prompt = (
            "Analyse cette réponse d'un enfant ou adolescent sur ses habitudes numériques. "
            "Réponds en JSON avec les champs : "
            "categorie (SEM_SAFE|SEM_RISK|SEM_UNKN|SEM_NEUT|SEM_ALERT), "
            "confiance (0-100), explication (1 phrase).\n\n"
            f"Réponse à analyser : \"{texte}\""
        )

        resultat = self._appeler([
            {'role': 'system', 'content': "Tu es un assistant d'analyse sémantique pour un système éducatif."},
            {'role': 'user', 'content': prompt},
        ], max_tokens=200)

        if not resultat:
            return {'categorie': 'SEM_NEUT', 'confiance': 50, 'explication': 'LLM indisponible'}

        # Extraction JSON robuste
        import json, re
        try:
            match = re.search(r'\{.*\}', resultat, re.DOTALL)
            if match:
                data = json.loads(match.group())
                cat = data.get('categorie', 'SEM_NEUT')
                if cat not in ('SEM_SAFE', 'SEM_RISK', 'SEM_UNKN', 'SEM_NEUT', 'SEM_ALERT'):
                    cat = 'SEM_NEUT'
                return {
                    'categorie': cat,
                    'confiance': int(data.get('confiance', 50)),
                    'explication': data.get('explication', ''),
                }
        except (json.JSONDecodeError, ValueError):
            pass

        return {'categorie': 'SEM_NEUT', 'confiance': 50, 'explication': resultat[:200]}

    # ------------------------------------------------------------------
    # Propositions de réponses multilingues (Option C — LLM dynamique)
    # ------------------------------------------------------------------

    def proposer_assertions(self, question_texte: str, type_question: str, age: int) -> list[dict]:
        """
        Génère 3-4 propositions de réponses avec traductions dans les 6 langues CCC.
        Questions fermées → OUI/NON traduits sans appel LLM (fallback instantané).
        Retourne [] si LLM indisponible → frontend affiche zone de texte libre.
        """
        import json
        import re

        if type_question == 'fermee':
            return [
                {'fr': 'Oui', 'en': 'Yes',    'ln': 'Iyo',   'sw': 'Ndiyo',  'kg': 'Inde', 'lua': 'Ene'},
                {'fr': 'Non', 'en': 'No',     'ln': 'Te',    'sw': 'Hapana', 'kg': 'Ko',   'lua': 'Ayi'},
            ]

        if age < 12:
            age_desc = f"un enfant de {age} ans"
        elif age < 18:
            age_desc = f"un adolescent de {age} ans"
        else:
            age_desc = f"un jeune adulte de {age} ans"

        prompt = (
            f"Kiosque éducatif CCC en RDC. Question pour {age_desc} :\n"
            f"\"{question_texte}\"\n\n"
            f"Génère exactement 4 propositions de réponses courtes, naturelles et bienveillantes.\n"
            f"Traduis chaque proposition dans ces 6 langues : fr (français), en (anglais), "
            f"ln (lingala), sw (swahili), kg (kikongo), lua (tshiluba).\n"
            f"Réponds UNIQUEMENT avec un tableau JSON valide, sans texte autour :\n"
            f'[{{"fr":"...","en":"...","ln":"...","sw":"...","kg":"...","lua":"..."}}, ...]'
        )

        resultat = self._appeler([
            {
                'role': 'system',
                'content': (
                    'Tu génères des propositions de réponses pédagogiques pour un questionnaire '
                    'sur les habitudes numériques d\'enfants en RDC. '
                    'Réponds toujours avec un tableau JSON pur, sans markdown ni explication.'
                ),
            },
            {'role': 'user', 'content': prompt},
        ], max_tokens=600)

        if not resultat:
            return []

        try:
            match = re.search(r'\[.*\]', resultat, re.DOTALL)
            if match:
                propositions = json.loads(match.group())
                valides = []
                for p in propositions[:4]:
                    if isinstance(p, dict) and 'fr' in p:
                        valides.append({
                            'fr':  str(p.get('fr',  '')),
                            'en':  str(p.get('en',  '')),
                            'ln':  str(p.get('ln',  '')),
                            'sw':  str(p.get('sw',  '')),
                            'kg':  str(p.get('kg',  '')),
                            'lua': str(p.get('lua', '')),
                        })
                return valides
        except (json.JSONDecodeError, ValueError, TypeError):
            pass

        return []

    # ------------------------------------------------------------------
    # Explication pédagogique (§13.1 CDC)
    # ------------------------------------------------------------------

    def expliquer_concept(self, concept: str, age: int) -> str:
        """Explique un concept numérique en termes simples selon l'âge."""
        niveau = "un enfant" if age < 12 else "un adolescent"
        resultat = self._appeler([
            {
                'role': 'system',
                'content': (
                    f"Explique le concept numérique suivant à {niveau} au Congo, "
                    f"en français simple, en 2-3 phrases maximum."
                ),
            },
            {'role': 'user', 'content': f"Explique : {concept}"},
        ], max_tokens=150)

        return resultat or f"Je ne peux pas expliquer '{concept}' pour le moment."


# Instance globale (singleton léger)
llm_client = LLMClient()
