# Cahier des charges — Portail Ticketing T24

**Projet :** Application de gestion des incidents de production Core Banking (T24)  
**Client / contexte :** Umnia Bank  
**Version document :** 1.0 — Juin 2026  
**État :** Application en développement (MVP fonctionnel)

---

## 1. Contexte et objectifs

### 1.1 Contexte

Les agences et les équipes de production T24 doivent remonter, suivre et résoudre les incidents applicatifs de manière structurée. Aujourd’hui, les échanges sont dispersés (e-mail, téléphone, fichiers locaux), ce qui complique le suivi, la traçabilité et la mesure des délais de résolution.

### 1.2 Objectif général

Mettre en place un **portail web de ticketing** permettant de :

- créer et suivre des tickets d’incident ;
- affecter les tickets aux techniciens support ;
- piloter l’activité via un tableau de bord type Kanban ;
- administrer les référentiels (utilisateurs, agences, domaines) ;
- sécuriser l’accès par rôles (RBAC).

### 1.3 Périmètre fonctionnel (MVP livré)

| Inclus | Hors périmètre actuel |
|--------|------------------------|
| Authentification JWT | Intégration SSO / Active Directory |
| CRUD incidents + workflow statuts | Drag & drop Kanban |
| Affectation / réaffectation | Notifications e-mail / SMS |
| Dashboard Kanban + liste | Application mobile native |
| Admin utilisateurs / agences / domaines | Module RH complet (rôle MANAGE_USERS) |
| Pièce jointe à la création (base64) | Stockage fichiers dédié (S3, NAS) |
| API messages & base de connaissances (backend) | UI messagerie / REX (frontend retiré) |

---

## 2. Acteurs et rôles

### 2.1 Profils utilisateurs

| Rôle | Code | Description |
|------|------|-------------|
| **Administrateur DSI** | `ADMIN_DSI` | Vision globale, administration, affectations, clôture |
| **Technicien Support Production** | `SUPPORT_PROD` | Traite les tickets qui lui sont affectés (domaine associé) |
| **Utilisateur Agence** | `AGENCE_SIEGE` | Crée et suit ses propres tickets |
| **Gestion RH** (prévu) | `MANAGE_USERS` | Compte seedé, pas d’espace dédié dans l’UI actuelle |

### 2.2 Comptes de démonstration

| Utilisateur | Mot de passe | Rôle |
|-------------|--------------|------|
| `admin_dsi` | `Admin@1234` | Administrateur |
| `support_prod` | `Support@1234` | Technicien |
| `agence_user` | `Agence@1234` | Agence |

---

## 3. Exigences fonctionnelles

### 3.1 Authentification et sécurité

| ID | Exigence | Priorité |
|----|----------|----------|
| AUTH-01 | Connexion par identifiant / mot de passe | Obligatoire |
| AUTH-02 | Émission d’un token JWT à la connexion | Obligatoire |
| AUTH-03 | Déconnexion et redirection vers la page login | Obligatoire |
| AUTH-04 | Protection des routes frontend par guards (auth + rôle) | Obligatoire |
| AUTH-05 | Injection du token Bearer sur chaque requête API | Obligatoire |
| AUTH-06 | Réponses HTTP 401 / 403 en JSON en cas d’accès refusé | Obligatoire |

### 3.2 Gestion des incidents

| ID | Exigence | Acteur | Priorité |
|----|----------|--------|----------|
| INC-01 | Créer un ticket : domaine, description, priorité | Agence | Obligatoire |
| INC-02 | Joindre une photo ou un fichier (max 5 Mo) à la création | Agence | Obligatoire |
| INC-03 | Génération automatique d’une référence unique (`INC-XXXXXXXX`) | Système | Obligatoire |
| INC-04 | Consulter ses propres tickets | Agence | Obligatoire |
| INC-05 | Consulter les tickets affectés | Support | Obligatoire |
| INC-06 | Consulter tous les tickets | Admin | Obligatoire |
| INC-07 | Passer un ticket à **En cours** | Support | Obligatoire |
| INC-08 | Marquer un ticket **Résolu** | Support / Admin | Obligatoire |
| INC-09 | **Clôturer** un ticket résolu | Admin | Obligatoire |
| INC-10 | Filtrage des données selon le rôle connecté | Système | Obligatoire |

### 3.3 Priorités

Valeurs autorisées : **BASSE**, **MOYENNE**, **HAUTE**, **CRITIQUE**.

### 3.4 Cycle de vie d’un incident

```
OUVERT → EN_COURS → RESOLU → CLOTURE
```

| Transition | Qui peut l’exécuter | Condition |
|------------|---------------------|-----------|
| → EN_COURS | Support (affecté), Admin | Statut OUVERT ou EN_COURS |
| → RESOLU | Support (affecté), Admin | Statut EN_COURS |
| → CLOTURE | Admin | Statut RESOLU |

### 3.5 Affectations

| ID | Exigence | Acteur | Priorité |
|----|----------|--------|----------|
| AFF-01 | Voir les tickets en attente d’affectation | Admin | Obligatoire |
| AFF-02 | Affecter un ticket à un technicien (domaine compatible) | Admin | Obligatoire |
| AFF-03 | Réaffecter un ticket à un autre technicien | Admin | Obligatoire |
| AFF-04 | Retirer l’affectation d’un ticket | Admin | Obligatoire |
| AFF-05 | Consulter ses affectations (lecture seule) | Support | Obligatoire |

**Règle d’affectation :** techniciens `SUPPORT_PROD` du même domaine que le ticket, ou administrateur DSI.

### 3.6 Tableau de bord

| ID | Exigence | Priorité |
|----|----------|----------|
| DASH-01 | Vue Kanban par statut (À faire, En cours, Résolu, Clôturé) | Obligatoire |
| DASH-02 | Vue liste alternative | Obligatoire |
| DASH-03 | Recherche textuelle (référence, description, domaine…) | Obligatoire |
| DASH-04 | Filtre par priorité | Obligatoire |
| DASH-05 | Données filtrées selon le rôle (agence / support / admin) | Obligatoire |

### 3.7 Administration

| ID | Exigence | Priorité |
|----|----------|----------|
| ADM-01 | CRUD utilisateurs (username, email, rôle, agence, domaine optionnel) | Obligatoire |
| ADM-02 | CRUD agences (code, nom, ville) | Obligatoire |
| ADM-03 | CRUD domaines techniques (ex. APPLI-T24) | Obligatoire |
| ADM-04 | Accès réservé au rôle `ADMIN_DSI` | Obligatoire |

### 3.8 Fonctionnalités backend disponibles (UI non exposée)

- Messagerie par incident (`/api/messages`)
- Base de connaissances REX (`/api/knowledge-base`)
- Calcul MTTR (`/api/incidents/mttr`)

---

## 4. Exigences non fonctionnelles

### 4.1 Architecture technique

| Couche | Technologie |
|--------|-------------|
| Frontend | Angular 18, TypeScript, SCSS, standalone components |
| Backend | Spring Boot 3.4, Java 21 |
| API | REST JSON |
| Sécurité | Spring Security + JWT (jjwt) |
| ORM | Spring Data JPA, MapStruct |
| Migrations | Flyway (PostgreSQL prod) |
| Dev DB | H2 en mémoire (profil `dev`) |
| Prod DB | PostgreSQL |

### 4.2 Déploiement cible

| Environnement | Frontend | Backend | Base |
|---------------|----------|---------|------|
| Développement | `http://localhost:4200` | `http://localhost:8081` | H2 |
| Production | IIS / reverse proxy | Spring Boot JAR | PostgreSQL |

### 4.3 Performance et volumétrie (cible)

- Temps de réponse API < 2 s (95e percentile) pour les listes < 1 000 tickets
- Support de 50 utilisateurs simultanés (phase 1)
- Pièces jointes : max **5 Mo** par ticket (encodage base64 en base)

### 4.4 Sécurité

- Mots de passe hashés (BCrypt)
- Token JWT avec expiration configurable (24 h par défaut)
- CORS configuré pour le frontend
- Aucun secret en dur dans le code frontend (variables `environment`)

### 4.5 Ergonomie (UI)

- Charte graphique Umnia Bank (bordeaux `#8A2432`, or `#C5A059`)
- Interface responsive (desktop prioritaire)
- Navigation latérale par rôle
- Messages de succès / erreur (toasts)
- Scroll vertical sur les pages longues

### 4.6 Maintenabilité

- Structure Angular : composants en 4 fichiers (`.html`, `.scss`, `.ts`, `.spec.ts`)
- Services Angular séparés (`auth`, `incident`, `admin`)
- Backend en couches (controller → service → repository)
- Migrations SQL versionnées

---

## 5. Modèle de données (résumé)

### Entités principales

- **Agence** : code, nom, ville
- **Rôle** : label (ADMIN_DSI, SUPPORT_PROD, AGENCE_SIEGE…)
- **Utilisateur** : username, email, password_hash, rôle, agence, domaine (optionnel)
- **Domaine** : nom (ex. APPLI-T24, Paiement, COB)
- **Type incident** : nom (ex. INCIDENT)
- **Incident** : référence, description, statut, priorité, domaine, type, créateur, assigné, dates, pièce jointe
- **Message** : contenu, incident, expéditeur, pièce jointe
- **KnowledgeBaseRex** : code erreur T24, solution, script, incident lié

### Statuts incident

`OUVERT` | `EN_COURS` | `RESOLU` | `CLOTURE`

---

## 6. Interfaces utilisateur par rôle

### Agence (`/agence/*`)

- Dashboard
- Incidents (création + suivi)
- Pas d’accès Affectations

### Support (`/support/*`)

- Dashboard
- Incidents (tickets affectés + actions statut)
- Affectations (lecture seule)

### Admin (`/admin/*`)

- Dashboard
- Incidents (registre complet + actions)
- Affectations (gestion complète)
- Utilisateurs
- Agences
- Domaines

---

## 7. API REST (principaux endpoints)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/login` | Authentification |
| POST | `/api/incidents` | Créer un incident |
| GET | `/api/incidents/dashboard` | Données dashboard |
| GET | `/api/incidents/my` | Mes incidents (agence) |
| GET | `/api/incidents/assigned` | Incidents affectés (support) |
| GET | `/api/incidents/all` | Tous les incidents (admin) |
| GET | `/api/incidents/assignments` | Liste des affectations |
| PUT | `/api/incidents/{id}/process` | Passer en cours |
| PUT | `/api/incidents/{id}/resolve` | Résoudre |
| PATCH | `/api/incidents/{id}/close` | Clôturer |
| GET | `/api/incidents/domaines` | Domaines pour création |
| GET/POST/PUT/DELETE | `/api/admin/*` | Administration |
| PUT | `/api/admin/incidents/{id}/assign/{userId}` | Affecter |
| PATCH | `/api/admin/incidents/{id}/unassign` | Désaffecter |

---

## 8. Contraintes et hypothèses

1. Les utilisateurs disposent d’un navigateur moderne (Chrome, Edge, Firefox).
2. Le backend est accessible depuis le poste client (réseau local ou VPN).
3. Les pièces jointes sont stockées en base (TEXT base64) — non adapté à très gros volumes.
4. Un seul domaine technique principal est seedé : `APPLI-T24`.
5. L’application est monolingue (français / anglais mixte sur certains libellés UI).

---

## 9. Planning indicatif (phases)

| Phase | Contenu | Statut |
|-------|---------|--------|
| **Phase 1 — MVP** | Auth, incidents, RBAC, admin, dashboard Kanban, pièces jointes | ✅ En cours |
| **Phase 2** | Messagerie incident, REX, MTTR dans l’UI | 🔲 À faire |
| **Phase 3** | Notifications, SSO, stockage fichiers dédié | 🔲 À faire |
| **Phase 4** | Déploiement préprod / prod (IIS + PostgreSQL) | 🔲 À faire |

---

## 10. Critères d’acceptation (recette)

1. Un utilisateur agence peut créer un ticket avec pièce jointe et le voir dans son dashboard.
2. Un admin peut affecter le ticket à un technicien du bon domaine.
3. Le technicien voit le ticket, le passe en cours puis résolu.
4. L’admin clôture le ticket ; il apparaît en colonne « Clôturé ».
5. Un utilisateur non authentifié est redirigé vers `/login`.
6. Un technicien ne voit pas les tickets des autres techniciens.
7. La déconnexion ramène à la page login ; un autre compte peut se connecter.

---

## 11. Livrables

- Code source backend (`backend/`)
- Code source frontend (`frontend/`)
- Migrations Flyway (`backend/src/main/resources/db/migration/`)
- Documentation technique (`docs/architecture-fonctionnelle-technique.md`)
- Guide déploiement préprod (`docs/preprod-iis-deployment.md`)
- **Ce cahier des charges** (`docs/cahier-des-charges.md`)

---

## 12. Contacts et validation

| Rôle | Responsabilité |
|------|----------------|
| MOA / Métier | Validation des règles incident et affectation |
| MOE / DSI | Développement, déploiement, sécurité |
| Utilisateurs pilotes | Recette fonctionnelle (agence, support, admin) |

---

*Document généré à partir de l’état réel du dépôt `projet` — T24 Ticketing Umnia Bank.*
