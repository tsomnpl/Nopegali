# Nopégali — plateforme numérique

Plateforme de démonstration pour **Nopégali Boulevard**, Lomé. Ce n'est pas un site vitrine : menu, commandes, réservations, QR tables, cuisine, stocks et administration sont connectés à une base de données.

## Installation

```bash
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Accès de l'équipe

L'administrateur (adresses de `ADMIN_EMAILS`) attribue un rôle à chaque adresse e-mail depuis `/admin/equipe`. À la connexion, `/espace` ouvre l'espace correspondant : `/cuisine`, `/boissons`, `/salle` ou `/admin`.

Les écrans de l'équipe interrogent `/api/staff/alerts` toutes les 7 secondes et sonnent à chaque nouveauté. `Notification.audience` liste les rôles à prévenir ; la gestion et l'administrateur reçoivent tout. Le support passe par les tickets de `/admin/support` et par WhatsApp (numéro modifiable dans `/admin/parametres`).

## Comptes de démonstration (développement local)

Ces comptes ne fonctionnent que lorsque Clerk n'est pas configuré. Ils sont refusés sur le site en ligne.

Mot de passe commun : `Demo-Nopegali-2026!`

- `admin@nopegali.demo`
- `gerant@nopegali.demo`
- `salle@nopegali.demo`
- `cuisine@nopegali.demo`
- `client@nopegali.demo`

Ces comptes n'utilisent aucune donnée personnelle réelle.

## Règles de contenu

Les tarifs publiés viennent de la transcription TikTok fournie pour la carte. La correspondance entre chaque montant et une portion, les horaires, les téléphones et les allergènes restent à confirmer par le restaurant. Les anciens prix provisoires ne sont plus affichés sur le menu public.

## Production

1. Sur Vercel, créer une base PostgreSQL, par exemple Prisma Postgres ou Neon.
2. Définir `DATABASE_URL` avec l'URL PostgreSQL, jamais une URL SQLite `file:`.
3. Définir `SESSION_SECRET` avec une valeur longue et unique.
4. Définir `NEXT_PUBLIC_APP_URL` avec l'URL publique du site.
5. Définir `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` et `CLERK_SECRET_KEY` pour la connexion Clerk.
6. Définir `ADMIN_EMAILS` avec les deux e-mails administrateurs, séparés par une virgule.
7. Définir `RODIUM_API_KEY` pour l'assistant. `RODIUM_BASE_URL` et `RODIUM_MODEL` sont optionnels.
8. Désactiver le mode démonstration après validation des contenus.
9. N'activer TMoney / Flooz qu'après contrat marchand et tests sandbox.

SQLite reste réservé au développement local. Le build Vercel prépare le schéma PostgreSQL, initialise les données seulement si la base est vide, puis synchronise le menu publié sans écraser les plats déjà administrés.

Si le dashboard Vercel a encore l'ancien Build Command `next build`, le remplacer par `node scripts/vercel-build.mjs`, puis redéployer le dernier commit de `main`.
