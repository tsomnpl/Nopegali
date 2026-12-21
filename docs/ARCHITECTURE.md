# Architecture Nopégali

## Choix techniques

- **Next.js 16 + TypeScript** : un seul socle pour le site public, l'espace client, la salle, la cuisine et l'administration. Utile pour le SEO local et pour une équipe réduite.
- **Prisma** : schéma versionnable, migrations, accès typé.
- **SQLite en développement** : PostgreSQL n'est pas installé sur la machine actuelle. La production Vercel utilise PostgreSQL.
- **Sessions JWT httpOnly** : pas de mot de passe en clair, cookie inaccessible au JavaScript.
- **Paiements** : architecture prête, aucun prestataire activé sans clés. Un paiement n'est jamais marqué réussi sur la seule réponse du navigateur.

## Espaces

1. Site public et client
2. Salle / cuisine
3. Administration

## Modules restant à brancher

- CinetPay ou PayDunya après ouverture d'un compte marchand
- WhatsApp / SMS
- PWA et cache menu
- Commande de groupe
- Abonnements repas
- Exports CSV/PDF
- PostgreSQL de production
