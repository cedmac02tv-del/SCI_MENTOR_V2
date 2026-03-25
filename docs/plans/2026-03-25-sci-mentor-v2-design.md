# 🏠 SCI Mentor V2 — Document de Conception

## Vision

Transformer SCI Mentor en une **application web moderne, mobile-first et gratuite** pour gérer intégralement une SCI : biens, locataires, baux, loyers, charges, comptabilité, déclaration fiscale 2072, avec un assistant IA et un design premium.

---

## Contexte & Motivations

| Motivation | Problème V1 | Solution V2 |
|-----------|-------------|-------------|
| 🎨 Design/UX mobile | Interface desktop-only, pas adaptée au téléphone | PWA mobile-first, animations, gradients vibrants |
| 🏗️ Fonctionnalités | Pas d'export PDF, pas d'alertes, pas de 2072 | 8 nouvelles features (voir ci-dessous) |
| 🔧 Architecture | Code difficile à maintenir | Architecture modulaire, composants réutilisables |
| 🌍 Accès distant | App locale uniquement | Déploiement Vercel gratuit, PWA installable |

---

## Stack Technique

| Couche | Choix | Justification |
|--------|-------|---------------|
| Framework | **Next.js 15** (App Router) | SSR, server actions, écosystème mature |
| Mobile | **PWA** | Gratuit, installable, une seule codebase |
| UI | **Tailwind CSS 4 + Shadcn/ui** | Composants accessibles, customisation poussée |
| Base de données | **Supabase** (nouveau projet) | PostgreSQL gratuit (500 MB), Auth intégrée |
| ORM | **Prisma** | Migrations fiables, typage fort |
| Hébergement | **Vercel** (gratuit) | Déploiement automatique, HTTPS, CDN |
| Graphiques | **Recharts** | Graphiques interactifs React |
| PDF | **@react-pdf/renderer** | Génération PDF côté serveur |
| IA | **NotebookLM MCP** | Requêtes IA ancrées sur les documents SCI |

---

## 🎨 Direction Artistique — "Moderne & Coloré"

### Palette de couleurs
- **Primaire** : Violet-indigo vibrant (`#6366F1` → `#8B5CF6`) — gradient signature
- **Secondaire** : Rose-fuchsia (`#EC4899`) pour les accents et CTAs
- **Succès** : Émeraude (`#10B981`) — paiements reçus, statuts positifs
- **Warning** : Ambre (`#F59E0B`) — loyers en retard, alertes
- **Danger** : Rouge corail (`#EF4444`) — impayés, erreurs
- **Fond clair** : Blanc avec nuance froide (`#FAFBFF`)
- **Fond sombre** (dark mode) : Bleu nuit (`#0F172A`)
- **Surfaces** : Glassmorphism léger avec `backdrop-blur` + bordures subtiles

### Typographie
- **Titres** : `Outfit` (Google Fonts) — moderne, géométrique
- **Corps** : `Inter` — lisibilité optimale

### Effets visuels
- Gradients vibrants sur les headers et les cartes KPI
- Micro-animations sur les transitions (Framer Motion)
- Hover effects avec scale + shadow sur les cartes
- Bottom navigation animée sur mobile
- Skeleton loaders pour le chargement
- Confetti ou animation de succès sur les paiements marqués comme reçus 🎉

---

## 📐 Architecture des Pages

### Navigation
- **Desktop** : Sidebar collapsible à gauche avec icônes + labels
- **Mobile** : Bottom navigation bar avec 5 onglets + menu "Plus"

### Pages principales

| # | Page | Description | Priorité |
|---|------|-------------|----------|
| 1 | **Dashboard** | KPIs animés, graphique cash-flow, alertes, taux d'occupation | P1 |
| 2 | **Biens** | Liste cards/grille, fiche détail, photos, archivage | P1 |
| 3 | **Locataires** | Liste, fiche contact, historique paiements | P1 |
| 4 | **Baux** | Création avec composantes, lien bien↔locataire, révisions indices | P1 |
| 5 | **Loyers** | Génération auto, suivi paiements, timeline visuelle | P1 |
| 6 | **Charges** | CRUD, catégories, déductibilité 2072, récurrence | P1 |
| 7 | **Comptabilité** | Journal écritures, récapitulatifs, export | P1 |
| 8 | **Factures** | Génération PDF, envoi, historique | P2 |
| 9 | **Déclaration 2072** | Pré-remplissage automatique, aperçu, export | P2 |
| 10 | **Alertes** | Centre de notifications (impayés, échéances, baux) | P2 |
| 11 | **Paramètres** | Info SCI, TVA, thème, profil utilisateur | P1 |
| 12 | **Assistant IA** | Chat IA pour questionner les données SCI | P3 |

---

## 🗄️ Modèle de Données (Évolutions vs V1)

### Modèles conservés (11)
Tous les modèles existants sont conservés avec leurs relations. Améliorations possibles :

| Modèle | Évolution V2 |
|--------|-------------|
| `Bien` | + champ `photos` (URLs Supabase Storage), + `rendement_brut` calculé |
| `Locataire` | + champ `telephone`, + `notes` |
| `Bail` | + `type_bail` (commercial/habitation/professionnel) |
| `Charge` | + `justificatif_url` (scan facture) |
| `Facture` | + `envoyee_le`, `relance_count` |

### Nouveaux modèles

| Modèle | But |
|--------|-----|
| `Alerte` | Notifications système (loyers impayés, baux expirant, etc.) |
| `Utilisateur` | Multi-utilisateur avec rôles (admin, lecteur, comptable) |
| `AuditLog` | Traçabilité des actions (qui a fait quoi, quand) |

---

## 📋 Phasage de l'Implémentation

### 🟢 Phase 1 — Fondations (Sessions 1-3)
> Objectif : App fonctionnelle avec les features de base, design premium

- Setup projet (Next.js, Prisma, Supabase, PWA)
- Design system complet (couleurs, typo, composants)
- Layout responsive (sidebar + bottom-nav)
- Dashboard avec KPIs
- CRUD Biens + Locataires

### 🟡 Phase 2 — Cœur Métier (Sessions 4-6)
> Objectif : Toute la gestion locative opérationnelle

- CRUD Baux + Composantes + Révisions d'indices
- Génération et suivi des Loyers
- Gestion des Charges (catégories, 2072)
- Comptabilité (écritures auto, récapitulatifs)
- Paramètres SCI

### 🔴 Phase 3 — Features Avancées (Sessions 7-9)
> Objectif : Les fonctionnalités qui différencient la V2

- Export PDF (factures, récapitulatifs)
- Alertes et notifications
- Dashboard enrichi (graphiques de rentabilité, taux d'occupation)
- Déclaration 2072 pré-remplie
- Dark mode complet

### 🟣 Phase 4 — Premium (Sessions 10+)
> Objectif : Les features "wow"

- Multi-utilisateur (Supabase Auth + rôles)
- Mode offline (service worker + cache)
- Assistant IA (NotebookLM)
- Animations avancées, Polish final
- Déploiement Vercel

---

## Critères de Succès

1. ✅ L'app fonctionne sur mobile (Chrome/Safari) comme une app native
2. ✅ Le design impressionne dès la première visite
3. ✅ Toutes les opérations de la V1 sont possibles + les 8 nouvelles features
4. ✅ Accessible gratuitement depuis n'importe quel appareil via URL Vercel
5. ✅ Temps de chargement < 2s sur mobile
6. ✅ Code modulaire et maintenable

---

*Document de conception — SCI Mentor V2 — 25 mars 2026*
