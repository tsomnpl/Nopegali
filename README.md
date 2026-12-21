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

## Comptes de démonstration

Mot de passe commun : `Demo-Nopegali-2026!`

- `admin@nopegali.demo`
- `gerant@nopegali.demo`
- `salle@nopegali.demo`
- `cuisine@nopegali.demo`
- `client@nopegali.demo`

Ces comptes n'utilisent aucune donnée personnelle réelle.

## Règles de contenu

Les prix, horaires, téléphones et allergènes de démonstration ne sont pas des informations officielles. Le bandeau de démonstration reste visible tant que `demoMode` est actif dans l'administration.

## Production

1. Passer `DATABASE_URL` à PostgreSQL.
2. Changer `SESSION_SECRET`.
3. Désactiver le mode démonstration après validation des contenus.
4. N'activer TMoney / Flooz qu'après contrat marchand et tests sandbox.
