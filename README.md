# Factura

SaaS de facturation pour travailleurs autonomes et petites entreprises : gestion de clients,
création de factures avec numérotation automatique, suivi des paiements et tableau de bord de
revenus.

Stack : Next.js 16 (App Router, Server Actions), TypeScript, Tailwind CSS, Prisma 7 + SQLite,
sessions signées (JWT via `jose`), mots de passe hashés avec `bcryptjs`.

## Démarrer en local

```bash
npm install
npx prisma migrate dev   # crée la base SQLite et applique le schéma
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

Un fichier `.env` avec `DATABASE_URL` et `SESSION_SECRET` est requis (déjà généré dans ce repo).
Si tu repars de zéro : copie `DATABASE_URL="file:./dev.db"` et génère un secret avec
`openssl rand -base64 32` pour `SESSION_SECRET`.

## Fonctionnalités du MVP

- Inscription / connexion avec sessions sécurisées (cookies httpOnly)
- Gestion de clients (créer, lister, supprimer)
- Création de factures avec plusieurs items, numérotation automatique (`INV-0001`, ...)
- Changement de statut (Brouillon → Envoyée → Payée)
- Export en PDF via l'impression du navigateur (bouton "Imprimer / PDF" sur la facture)
- Tableau de bord : revenus encaissés, montant en attente, nombre de factures/clients

## Prochaines étapes pour aller plus loin

Ce sont les étapes normales pour transformer un MVP en produit commercialisable — aucune n'est
faite automatiquement, à toi (ou à moi, sur demande) de les prioriser :

1. **Paiements** : intégrer Stripe pour accepter les paiements en ligne et gérer les abonnements
   SaaS (facturation récurrente de tes propres clients payants).
2. **Envoi de courriels** : brancher un service (Resend, Postmark) pour envoyer les factures par
   courriel directement depuis l'app plutôt que de les imprimer manuellement.
3. **Déploiement** : héberger sur Vercel + une base Postgres hébergée (ex: Neon, Prisma Postgres)
   au lieu de SQLite local, qui ne convient pas à un déploiement multi-instance.
4. **Nom de domaine + branding** : choisir un nom, un domaine, et personnaliser la landing page.
5. **Validation du marché** : parler à 10-20 travailleurs autonomes de ta région pour valider que
   le produit résout un vrai problème avant d'investir plus de temps.

## Déploiement sur Vercel

1. Remplace SQLite par Postgres (change `provider` dans `prisma/schema.prisma` et l'adapter dans
   `src/lib/prisma.ts` pour `@prisma/adapter-pg`).
2. Ajoute `DATABASE_URL` et `SESSION_SECRET` dans les variables d'environnement Vercel.
3. `vercel deploy`.
