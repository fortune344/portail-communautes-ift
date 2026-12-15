# Portail des communautés – Institut français du Togo

Prototype de démonstration pour le hackathon IFT. Il centralise les communautés tech accompagnées à Lomé, l'historique des événements, l'émargement du jour et le registre des conventions, puis produit un bilan chiffré.

Ce n'est pas le site officiel de l'Institut. Toutes les personnes, communautés et présences livrées par le script de démonstration sont fictives.

## Le problème

L'Institut collabore avec des communautés (ateliers, meetups, formations) sans outil commun. Les référents sont dans des carnets, les présences ne sont pas fiables, les conventions papier n'alertent personne à l'échéance, et un rapport d'activité demande de recompter à la main. Le portail rend ces quatre manques actionnables : annuaire, mémoire des événements, émargement en moins de dix secondes, échéances et bilan.

## Ce que le portail fait

- **Annuaire public** des communautés, filtrable par thématique, avec fiche, référents et réseaux.
- **Frise des événements** (atelier, meetup, formation, hackathon, conférence), filtre par année, communauté, type et statut.
- **Émargement QR** : page imprimable vers `/presence/[code]`. Le participant, sans compte, donne le minimum, coche un consentement horodaté, et la présence est enregistrée. Anti-doublon par courriel hashé ou cookie. Ouvert seulement le jour de l'événement (heure de Lomé).
- **Conventions** : objet, signature, échéance, lien PDF. Le statut est calculé (active, à renouveler à moins de 30 jours, expirée) avec une alerte dans l'application. Historique des modifications.
- **Tableau de bord d'impact** : communautés actives, événements réalisés, personnes uniques, part des femmes, âges, thématiques, mois. Le site public ne montre que des agrégats, et masque les cases de moins de 5.
- **Bilan en un clic** et **compte rendu assisté**, avec export CSV et impression PDF (CSS).
- **Notion** : bouton « Synchroniser depuis Notion », journalisé.
- **Administration** : comptes, rôles, journal d'audit, paramètres.

## Captures

![Accueil](docs/captures/accueil.png)

![Tableau de bord](docs/captures/tableau-de-bord.png)

![QR d'émargement](docs/captures/qr-emargement.png)

![Conventions](docs/captures/conventions.png)

![Bilan](docs/captures/bilan.png)

![Accueil mobile](docs/captures/accueil-mobile.png)

![Émargement mobile](docs/captures/presence-mobile.png)

## Architecture

```mermaid
flowchart TD
  visiteur[Visiteur] --> pages[Pages publiques]
  participant[Participant QR] --> presence["/presence/code"]
  responsable[Responsable] --> espace[Espace]
  admin[Admin Institut] --> espace
  pages --> serveur[Server Components]
  presence --> serveur
  espace --> actions[Actions et routes serveur]
  actions --> authz[Contrôle du rôle et de la communauté]
  authz --> db[(Postgres / Neon)]
  authz --> audit[Journal d'audit]
  actions --> ia[Gemini Flash]
  ia --> gabarit[Gabarits français]
  actions --> notion[API Notion]
```

Next.js (App Router, React, TypeScript) rend les pages sur le serveur. Le JavaScript envoyé au public reste petit : les formulaires sont natifs, les graphiques sont du SVG, les filtres passent par l'URL. L'espace connecté ajoute le menu, les boutons d'envoi et l'assistant de compte rendu. Auth.js (NextAuth v5) ouvre une session JWT. Drizzle parle à Postgres. Les pages qui lisent la base sont rendues à la demande, pour ne pas figer une page vide au moment du build. La page Confidentialité est statique. Un service worker remet les pages publiques déjà vues si le réseau coupe. Il ne met pas en cache l'espace, l'émargement ni les API.

## Modèle de données

```mermaid
erDiagram
  communities ||--o{ referents : presente
  communities ||--o{ events : organise
  communities ||--o{ conventions : signe
  communities ||--o{ users : rattache
  events ||--o{ participations : accueille
  conventions ||--o{ convention_revisions : historise
  users ||--o{ audit_logs : produit
  users ||--o{ bilans : redige
```

| Table | Rôle |
| --- | --- |
| `communities` | Nom, slug, description, thématiques, réseaux, statut active / veille |
| `referents` | Contacts publics de la communauté |
| `users` | Comptes `ADMIN_INSTITUT` ou `RESPONSABLE_COMMUNAUTE`, communauté rattachée |
| `events` | Date, lieu, type, statut, compte rendu, photos, code QR, identifiant Notion |
| `participations` | Nom, courriel optionnel, tranche d'âge, genre optionnel, commune, consentement horodaté. Le courriel, le cookie et le code de suppression sont stockés hashés (poivre `AUTH_SECRET`) |
| `conventions` | Objet, signature, échéance, URL du PDF |
| `convention_revisions` | Photo du contenu avant chaque modification |
| `bilans` | Texte structuré et source (`ia` ou `gabarit`) |
| `audit_logs` | Actions sensibles, sans coordonnées de participants |
| `settings` | Nom de l'institution, délai d'alerte, dernier essai Notion |

Le statut d'une convention se calcule à la lecture : expirée si la date est passée, à renouveler si l'échéance est dans strictement moins de N jours (30 par défaut), active sinon.

## Sécurité et conformité

Trois rôles. Le visiteur n'a pas de compte. Le responsable gère sa communauté et ses événements, lit uniquement les conventions de sa communauté, et ne voit pas les comptes, le journal, le bilan global ni Notion. L'admin fait le reste.

Le contrôle est refait sur le serveur à chaque lecture et chaque écriture, à partir du compte relu en base (un changement de rôle s'applique sans attendre l'ancien jeton pour refuser un accès). Le middleware bloque en plus les URL d'administration. Une convention ou un événement hors périmètre répond par une page introuvable, pas par le contenu. L'export CSV et la synchro Notion répondent 401 ou 403.

Les présences ne sont jamais listées en public. Les cases d'effectif inférieur à 5 sont masquées. La commune n'est pas publiée, même en agrégat. Le texte de consentement (loi togolaise n° 2019-014 et RGPD) est affiché puis enregistré avec l'heure. Le code remis à l'écran permet la suppression. Le journal d'audit trace création, modification et suppression de convention, changement de rôle, export, suppression de présence, suppression d'événement, synchro Notion et génération de bilan, sans y copier les noms des participants.

En-têtes : `nosniff`, `SAMEORIGIN`, politique de référent stricte, permissions coupées pour caméra, micro et géolocalisation.

Limites connues, assumées : pas d'effacement automatique à date fixe (la suppression individuelle est immédiate) ; le PDF de convention est un lien, le portail ne le proxifie pas ; un responsable promu admin doit se reconnecter pour que le menu d'administration s'ouvre, le refus des accès retirés est lui immédiat.

## Intelligence artificielle

Deux boutons appellent l'API Gemini (modèle flash, variable `GEMINI_API_KEY`, surcharge `GEMINI_MODEL`). Le bilan ne reçoit que des agrégats. Le compte rendu reçoit le titre, la date, le lieu, le type, le nombre de présences et les notes saisies. Les courriels et les numéros détectés dans les notes sont retirés avant l'appel. Aucune liste de personnes n'est envoyée.

Si la clé manque, si le quota est dépassé ou si l'appel échoue (délai de 8 secondes), le même écran est rempli par un gabarit français calculé sur ces chiffres. Le texte indique « Rédigé avec l'IA – à relire » ou « Généré automatiquement à partir des données – à relire ». L'application ne tombe pas.

## Notion

1. Créer une intégration sur [Notion](https://www.notion.so/my-integrations) et copier le jeton interne dans `NOTION_TOKEN`.
2. Créer une base, et inviter l'intégration sur la page (menu … → Connexions).
3. Copier l'identifiant de la base (les 32 caractères de l'URL, avec ou sans tirets) dans `NOTION_DATABASE_ID`.
4. Colonnes attendues :

| Propriété | Type Notion | Obligatoire | Valeurs |
| --- | --- | --- | --- |
| Nom | Titre | oui | Titre de l'événement |
| Date | Date | oui | Jour de début |
| Communauté | Sélection ou texte | oui | Nom exact d'une communauté du portail |
| Type | Sélection | non | Atelier, Meetup, Formation, Hackathon, Conférence, Autre |
| Lieu | Texte | non | |
| Description | Texte | non | |
| Statut | Sélection | non | Prévu, Réalisé, Annulé |
| Compte rendu | Texte | non | |

5. Dans l'espace admin, ouvrir **Notion** et cliquer sur **Synchroniser depuis Notion**. Les pages déjà importées sont mises à jour. Rien n'est supprimé côté portail. L'action est journalisée. Sans variables, le bouton explique comment configurer et n'échoue pas.

Le client officiel `@notionhq/client` interroge la source de données de la base (API Notion 2025).

## Comptes de test

Mot de passe à changer avant tout usage réel. Le visiteur n'a pas de compte.

| Rôle | Courriel | Mot de passe |
| --- | --- | --- |
| Admin Institut | `admin@ift-demo.tg` | `Ift-Admin-2026!` |
| Responsable, Lomé Dev Circle | `responsable@ift-demo.tg` | `Ift-Resp-2026!` |
| Responsable, Women in Data Togo | `responsable2@ift-demo.tg` | `Ift-Resp2-2026!` |

`DEMO_HINTS=false` retire ces identifiants de la page de connexion.

## Installation locale

Prérequis : Node.js 20 ou plus (22 recommandé, le client Notion le demande) et Postgres.

```bash
git clone https://github.com/fortune344/portail-communautes-ift.git
cd portail-communautes-ift
cp .env.example .env
```

Dans `.env`, renseigner au minimum :

```bash
DATABASE_URL=postgresql://ift:ift@127.0.0.1:5432/portail_ift
AUTH_SECRET=$(openssl rand -base64 32)
AUTH_URL=http://localhost:3000
SETUP_SECRET=$(openssl rand -base64 24)
```

Puis :

```bash
npm install
npm run db:setup
npm run dev
```

Ouvrir http://localhost:3000. `npm run db:setup` applique les migrations puis charge la démonstration. Si des comptes existent déjà, il ne réécrit rien. `npm run db:reset` efface les données et recharge la démonstration.

```bash
npm test
npm run lint
npm run build
```

## Déploiement pas à pas

1. **Créer la base Neon.** Sur [neon.tech](https://neon.tech), créer un projet, ouvrir la base, et copier l'URL de connexion *pooled* (elle contient `sslmode=require`). C'est `DATABASE_URL`.
2. **Générer les secrets**, sur votre ordinateur : `openssl rand -base64 32` pour `AUTH_SECRET`, et `openssl rand -base64 24` pour `SETUP_SECRET`. Ne changez plus `AUTH_SECRET` après le chargement des données : il sert aussi à hasher les courriels et les codes de suppression.
3. **Importer le dépôt sur Vercel.** New Project → importer `fortune344/portail-communautes-ift`. Avant le premier déploiement, ouvrir Settings → Environment Variables et coller :

   | Variable | Obligatoire | Exemple |
   | --- | --- | --- |
   | `DATABASE_URL` | oui | l'URL Neon |
   | `AUTH_SECRET` | oui | le secret généré |
   | `AUTH_URL` | oui | `https://votre-projet.vercel.app` |
   | `SETUP_SECRET` | oui pour l'endpoint | le second secret |
   | `GEMINI_API_KEY` | non | clé Google AI Studio |
   | `GEMINI_MODEL` | non | `gemini-2.5-flash` |
   | `NOTION_TOKEN` | non | jeton d'intégration |
   | `NOTION_DATABASE_ID` | non | id de la base |
   | `DEMO_HINTS` | non | `true` le temps du jury, puis `false` |

   Déployer. Le build n'a pas besoin que les tables existent déjà.
4. **Charger le schéma et la démonstration**, depuis votre ordinateur, dans le dossier du projet :

   ```bash
   DATABASE_URL="postgresql://..." AUTH_SECRET="le même que Vercel" npm install
   DATABASE_URL="postgresql://..." AUTH_SECRET="le même que Vercel" npm run db:setup
   ```

   Autre voie, une seule fois : `curl -X POST https://votre-projet.vercel.app/api/setup -H "x-setup-secret: VOTRE_SETUP_SECRET"`. L'endpoint applique les migrations puis le seed, et refuse de réécrire une base qui a déjà des comptes.
5. **Vérifier.** Ouvrir l'accueil, se connecter avec `admin@ift-demo.tg`, contrôler la bannière des conventions, ouvrir le QR de l'événement du jour, émarger depuis un téléphone, puis rédiger le bilan. Si l'accueil a été construit avant le seed et semble vide, redéployer une fois depuis Vercel (Deployments → Redeploy).

Le guide pour les équipes de l'Institut est dans [docs/GUIDE_ADMIN.md](docs/GUIDE_ADMIN.md). La déclaration sur l'usage de l'IA est dans [docs/DECLARATION_IA.md](docs/DECLARATION_IA.md).
