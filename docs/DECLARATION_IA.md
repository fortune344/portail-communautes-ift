# Déclaration sur l'usage de l'intelligence artificielle

## Pour développer le portail

Le code de ce dépôt a été produit avec un agent de code dans Cursor (modèle Grok 4.7), à partir du cahier des charges du hackathon. L'agent a écrit l'application, les migrations, le jeu de données fictif, les tests et cette documentation.

Ce n'est pas une relecture humaine ligne à ligne par l'Institut. L'agent a ensuite exécuté les contrôles lui-même : compilation TypeScript, lint, `npm test` (règles d'autorisation, statut d'échéance, anti-doublon, repli de l'IA), `npm run build`, puis un parcours dans un navigateur des rôles admin, responsable et visiteur, y compris des appels directs aux routes d'export et de synchronisation. Les erreurs rencontrées (requêtes de dates, connexion) ont été corrigées et les parcours relancés.

Avant une mise en production réelle, une relecture humaine reste nécessaire, en particulier sur les textes juridiques et les habilitations.

## Dans le produit

Deux fonctions appellent l'API Google Gemini, modèle flash (`GEMINI_MODEL`, par défaut `gemini-2.5-flash`), uniquement si `GEMINI_API_KEY` est renseignée :

- le bilan d'activité, à partir des seuls agrégats de la période (effectifs, thématiques, conventions, noms de communautés) ;
- le compte rendu d'un événement, à partir du titre, de la date, du lieu, du type, du nombre de présences et des notes saisies par l'organisateur.

Aucune liste de participants n'est envoyée. Les courriels et les numéros repérés dans les notes sont retirés avant l'appel. Le prompt demande de ne pas inventer de chiffre ni de nom de personne.

Si la clé est absente, si le quota est dépassé, si le délai de 8 secondes est franchi ou si la réponse n'est pas exploitable, un gabarit déterministe en français produit le même type de texte à partir des mêmes données. L'écran le dit : « Rédigé avec l'IA – à relire » ou « Généré automatiquement à partir des données – à relire ». Rien n'est enregistré sans l'action de la personne qui relit.

La démonstration livrée dans cet environnement n'a pas de clé Gemini : le bilan des captures a été produit par le gabarit. Le chemin Gemini est le même code, avec repli testé.

## Ce qui n'utilise pas d'IA

L'émargement, les autorisations, le calcul d'échéance, les statistiques, l'export CSV et la synchronisation Notion sont du code classique, sans modèle.
