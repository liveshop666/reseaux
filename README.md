# Studio Réseaux SolveLab

Une appli **à part du CRM**, uniquement pour mes réseaux sociaux : **YouTube · TikTok · Instagram · Facebook · fiche Google**.

Je parle à un assistant comme dans Claude Code (bouton **+** pour mes photos et vidéos, **micro** pour dicter, bouton envoyer), dans le design de solvelab.fr. Il écrit les textes pour chaque réseau, monte la vidéo, me montre un aperçu, me dit ce qu'il fait — et **ne publie qu'après mon « je valide »**. Dans l'onglet de chaque réseau, je retrouve ce qu'il a publié.

```
 Studio (Vercel)                                         n8n (mon compte)
┌───────────────────────────────────┐   « Publier »   ┌───────────────────────────┐
│ 💬 Conversation avec l'assistant   │ ──────────────▶ │ Studio Réseaux — Publier   │
│    (Claude : texte, aperçus, outils)│                 │ attend l'heure si programmé│
│ ▶️ 🎵 📸 💼 📍 un onglet par réseau │ ◀── GET /due ── │ YouTube · TikTok│
│ 🗂️ Tout · 🔌 Comptes                │ ◀── PATCH ───── │ Instagram · fiche Google   │
└───────────────┬───────────────────┘   (x-api-key)   └───────────────────────────┘
                │ Supabase : projet SÉPARÉ du CRM, à créer plus tard (tables social_*, bucket reseaux-medias)
```

## Comment ça se passe

1. J'écris (ou je dicte) : « Fais un post sur le site du boulanger, pour Facebook et Instagram » + je joins des photos.
2. L'assistant regarde les photos, écrit un texte par réseau et affiche un **brouillon avec aperçu** (coupure « voir plus », compteur de caractères, limites du réseau).
3. Je corrige en discutant (« plus court », « ajoute un emoji ») ou je clique **✅ Je valide** / j'écris « je valide, publie sur YouTube ».
4. Il lance la publication (tout de suite ou à la date demandée) et me le dit. Le statut et le lien arrivent dans l'onglet du réseau.
5. « Fais-moi une vidéo avec ces photos » : il monte une vidéo verticale 9:16 (textes à l'écran, fondus, carte finale) **dans mon navigateur** (gratuit), puis me la propose.

## Garde-fous (« pas autonome »)

- La seule façon de publier est l'outil `publier`, que l'assistant n'a le droit d'utiliser que sur un **brouillon déjà affiché**, et **seulement si un message de ma part est arrivé après** : le serveur refuse sinon (même si l'IA se trompe).
- Un brouillon ne se publie qu'une fois. Chaque réseau a ses règles (vidéo obligatoire pour YouTube/TikTok, longueur…) vérifiées côté serveur.
- n8n ne fait que **demander ce qui est dû** (`GET /api/n8n/due`) ; chaque ligne passe aussitôt en « en cours » et ne part jamais deux fois.
- Vitesse : serveur à Paris (`vercel.json`, région `cdg1`) ; pages du menu préparées d'avance puis mises à jour derrière (`src/components/Instant.tsx`).
- Accès protégé par `ALLOWED_EMAILS` (même compte que le CRM). La clé `service_role`, la clé Claude et le jeton TikTok restent côté serveur.

## Pages

| Page | Contenu |
|---|---|
| `/` | la conversation (bouton « Nouvelle conversation » dans le menu) |
| `/reseau/youtube` · `tiktok` · `instagram` · `google` | tout ce qui a été publié / programmé / en erreur pour ce réseau, avec miniature, lien, Relancer, Annuler |
| `/historique` | « Tout » : chaque post réseau par réseau, filtres statut / réseau |
| `/mails` | boîte contact@solvelab.fr (IMAP/SMTP OVH) : reçus, envoyés, répondre, corbeille, « Tout supprimer » (tout le dossier → corbeille OVH). En dessous : **📅 Réservations Cal.com**, repérées par l’expéditeur (réponse au client pré-remplie). |
| `/santa-verdana` | plan de revenus de la série (5 piliers, seuils à atteindre) — rien n’est lancé |
| `/comptes` | état de chaque réseau, limites connues, étapes pour le brancher en mon nom ou au nom de la page, bouton « Connecter TikTok » |

## Installation

1. **Supabase** (projet **séparé** `studio-reseaux`, PAS celui du CRM — pas encore créé : limite de 2 projets gratuits atteinte, décidé le 2026-11-23) → *SQL Editor* → lancer [`0001_studio_reseaux.sql`](supabase/migrations/0001_studio_reseaux.sql) puis [`0002_assistant.sql`](supabase/migrations/0002_assistant.sql) puis [`0003_facebook.sql`](supabase/migrations/0003_facebook.sql). Tables `social_*` + bucket public `reseaux-medias`. Rien ne touche au CRM.
2. **Vercel** → importer `liveshop666/reseaux` → variables de [`.env.example`](.env.example) :
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ALLOWED_EMAILS`, `NEXT_PUBLIC_APP_URL`
   - `STUDIO_API_KEY` (clé partagée avec n8n)
   - **`ANTHROPIC_API_KEY`** : clé API Claude (console.anthropic.com), c'est le cerveau de l'assistant
3. **n8n** : importer [`n8n/studio-publier.json`](n8n/README.md), choisir les identifiants, remplir « Mes paramètres », publier, puis coller l'adresse du webhook dans Vercel (`N8N_PUBLISH_WEBHOOK_URL`) → *Redeploy*.
4. **Comptes** : brancher les réseaux un par un (`/comptes`, « Comment le brancher »). On peut commencer avec un seul.

## Coûts

- **Gratuit** : hébergement Vercel/Supabase (offres gratuites), montage vidéo (dans le navigateur), dictée vocale (navigateur), connexions directes aux réseaux, n8n.
- **Payant à l'usage** : l'assistant (API Claude). Comptez quelques centimes par conversation ; les images jointes pèsent un peu plus.

## Limites connues

| Réseau | Accepte | Limite |
|---|---|---|
| YouTube | vidéo (obligatoire) | vidéos en **privé** tant que Google n'a pas audité le projet API |
| TikTok | vidéo (obligatoire) | **privé** tant que l'app TikTok n'est pas auditée |
| Instagram | photo ou vidéo (obligatoire) | compte **professionnel** relié à la page Facebook + app Meta |
| Facebook | texte, photo, vidéo | publie sur une **Page** (pas le profil perso) ; app Meta + jeton de Page (`pages_manage_posts`) ; `facebook_page_id` dans « Mes paramètres » n8n |
| Fiche Google | texte, photo | Google doit **valider l'accès** à l'API ; pas de vidéo, pas de numéro de téléphone dans le texte |

Médias : JPG, PNG, WEBP, MP4, MOV, **50 Mo max**. Le montage vidéo demande un navigateur qui enregistre en MP4 (Chrome / Edge récents, Safari) ; il est **muet** pour l'instant (pas de musique).

## Décisions

- **Telegram** : non repris (le Studio s'installe sur le téléphone, avec aperçus).
- **Quota n8n** : réveil au clic, attente de l'heure pour les posts programmés, filet de sécurité toutes les 2 h.

## Stack

Next.js 15 (App Router, TypeScript, Tailwind 4) · Supabase (Postgres, Auth, Storage) · Claude (API Anthropic, flux en direct, outils) · n8n.
