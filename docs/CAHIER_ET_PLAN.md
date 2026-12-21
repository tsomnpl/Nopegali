# Nopégali — conception et plan

## Audit

- Aucun code existant. Ressources : 2 logos, 3 références de design, une fiche de recherche.
- Machine : Node 26, npm, Git. Pas de Docker ni PostgreSQL. SQLite utilisé en local.
- Informations commerciales non validées : prix, horaires, livraison, paiements, allergènes.

## Architecture

Next.js + Prisma + sessions httpOnly. Trois espaces : public/client, salle/cuisine, administration.

## Arborescence

Public : `/`, `/menu`, `/histoire`, `/galerie`, `/reservation`, `/panier`, `/contact`, `/faq`, `/evenements`, pages légales, `/table/[token]`, `/compte`.

Équipe : `/admin`, `/admin/commandes`, `/admin/reservations`, `/admin/menu`, `/admin/tables`, `/admin/stocks`, `/admin/clients`, `/admin/contenus`, `/admin/parametres`, `/admin/analyses`, `/cuisine`, `/salle`.

## Priorités

Critique : auth, menu administrable, commandes, réservations, dashboard.
Haute : QR, cuisine, stocks, contenus.
Moyenne : fidélité avancée, exports, PWA.
Expérimental : AR, WhatsApp Business, abonnements.

## À obtenir du restaurant

Menu officiel et prix, horaires, photos, moyens de paiement, livraison, histoire, mentions légales, validation du logo.
