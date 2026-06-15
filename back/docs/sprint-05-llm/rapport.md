# Sprint 05 — LLM DeepSeek

**Date :** 2026-06-15  
**Statut :** TERMINÉ

## Objectif

Intégrer DeepSeek comme LLM externe en remplacement d'Ollama (§13 CDC).

## Fichier créé

`engine/llm.py` — `LLMClient` + singleton `llm_client`

## Fonctions implémentées (§13.1 CDC)

| Méthode | Déclenchement | Fallback |
|---|---|---|
| `traduire(texte, langue_cible)` | Changement de langue | Texte original |
| `reformuler(question, age)` | Inactivité 40s | Question originale |
| `analyser_semantique(texte)` | Confiance < 70% | SEM_NEUT, confiance 50 |
| `expliquer_concept(concept, age)` | Demande utilisateur | Message d'excuse |

## Fonctions INTERDITES au LLM (§13.2 CDC — vérifiées)
- Tokenisation → Lexer
- Validation grammaticale → Parser LL(1)
- Catégorie sémantique principale → SemanticAnalyzer
- Calcul du score → Scorer
- Transitions → StateMachine

## Configuration
Variables dans `.env` :
```
DEEPSEEK_API_KEY=sk-...
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-chat
DEEPSEEK_TIMEOUT=5
```

## Mode dégradé
Si `DEEPSEEK_API_KEY` n'est pas configurée ou si timeout > 5s,
**toutes les méthodes retournent un fallback** sans lever d'exception.
Le système continue de fonctionner sans LLM (§13.3 CDC).
