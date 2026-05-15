# Structure detaillee du projet Ticketing

## 1. Vue globale

Ce repository est une application full-stack avec 2 blocs principaux:

- `backend/`: API REST Java Spring Boot
- `frontend/`: application web Angular
- `docs/`: documentation de deploiement et d exploitation

Structure racine principale:

- `README.md`
- `backend/`
- `frontend/`
- `docs/`

## 2. Backend (Spring Boot)

Chemin principal du code:

- `backend/src/main/java/com/t24/ticketing/`

Point d entree:

- `TicketingApplication.java`

### 2.1 Role des dossiers backend

- `controller/`: expose les endpoints HTTP (API REST)
- `service/`: contient la logique metier
- `repository/`: acces base de donnees via Spring Data JPA
- `entity/`: modeles persistants (tables SQL)
- `dto/`: objets de transfert API (request/response)
- `mapper/`: conversion DTO <-> Entity (MapStruct)
- `security/`: JWT, filtre d authentification, config securite
- `exception/`: gestion globale des erreurs API

### 2.2 Configuration backend

Fichier:

- `backend/src/main/resources/application.properties`

Points importants:

- Port API: `8081`
- Base: PostgreSQL `t24_ticketing`
- Flyway active pour migrations SQL
- JWT configure (`jwt.secret`, `jwt.expiration`)
- Hibernate en mode `validate`

### 2.3 Build et dependances

Fichier:

- `backend/pom.xml`

Stack principale:

- Spring Boot Web
- Spring Security
- Spring Data JPA
- Validation
- Flyway
- PostgreSQL
- MapStruct
- JWT (jjwt)
- Lombok

Version Java:

- Java 21

## 3. API backend (controllers)

### 3.1 Auth

Fichier:

- `controller/AuthController.java`

Role:

- Endpoint login `/api/auth/login`
- Appel `AuthService` pour authentifier et generer JWT

### 3.2 Incidents

Fichier:

- `controller/IncidentController.java`

Fonctions principales:

- creation d incident
- liste de mes incidents
- liste globale incidents
- transition de statut (`process`, `resolve`, `close`)
- recuperation MTTR
- recuperation types et domaines

### 3.3 Administration

Fichier:

- `controller/AdminController.java`

Fonctions principales:

- gestion utilisateurs
- gestion roles et privileges
- gestion agences
- gestion domaines
- gestion types d incident

### 3.4 Knowledge Base (REX)

Fichier:

- `controller/KnowledgeBaseController.java`

Fonctions:

- creation de fiche REX
- recherche par code erreur

### 3.5 Messagerie d incident

Fichier:

- `controller/MessageController.java`

Fonctions:

- poster un message sur incident
- lister la conversation d un incident

## 4. Logique metier backend (services)

### 4.1 AuthService

- authentifie user/password
- charge UserDetails
- genere JWT
- retourne profil utilisateur + role + privileges

### 4.2 IncidentService

- cree incident avec reference unique `INC-XXXXXXXX`
- applique workflow statuts:
  - `OUVERT`
  - `EN_COURS`
  - `RESOLU`
  - `CLOTURE`
- filtre incidents selon role/domaine
- calcule MTTR moyen

### 4.3 AdminService

- CRUD metier des utilisateurs, roles, privileges, agences, domaines, types
- hash du mot de passe via `BCryptPasswordEncoder`

### 4.4 MessageService

- associe message a incident + expediteur courant
- tri messages par date croissante

## 5. Securite backend

Fichiers:

- `security/SecurityConfig.java`
- `security/JwtAuthFilter.java`

Comportement:

- API stateless (pas de session serveur)
- CORS autorise `http://localhost:4200`
- `/api/auth/**` public
- toutes les autres routes authentifiees
- filtre JWT lit header `Authorization: Bearer <token>`
- `@PreAuthorize` controle les droits par role

## 6. Couche data backend

### 6.1 Entites principales

Dans `entity/`:

- `Utilisateur`
- `Role`
- `Privilege`
- `Agence`
- `Domaine`
- `IncidentType`
- `Incident`
- `KnowledgeBaseRex`
- `Message`

### 6.2 Repositories

Dans `repository/`:

- interfaces JPA pour chaque entite
- requetes derivees (ex: incidents par createur, messages par incident)

### 6.3 Mapper

Fichier:

- `mapper/IncidentMapper.java`

Role:

- conversion `IncidentCreateDTO -> Incident`
- conversion `Incident -> IncidentResponseDTO`
- mapping des champs relies (`createdBy.username`, `type.name`, etc.)

## 7. Base de donnees et migrations

Dossier:

- `backend/src/main/resources/db/migration/`

Migrations:

- `V1__init_schema.sql`: schema initial (agence, role, utilisateur, incident, knowledge_base_rex)
- `V2__add_attachment_to_incident.sql`: ajout colonne `attachment` a `incident`
- `V3__advanced_rbac_and_dynamic_types.sql`: RBAC avance, types dynamiques, domaines, role_privilege
- `V4__add_attachment_to_rex.sql`: ajout `attachment` a `knowledge_base_rex`
- `V5__incident_messages.sql`: table `incident_message`

## 8. Frontend (Angular)

Chemin principal:

- `frontend/src/app/`

Demarrage Angular:

- `frontend/src/main.ts`

Config app:

- `frontend/src/app/app.config.ts`

Routing:

- `frontend/src/app/app.routes.ts`

### 8.1 Role des dossiers frontend

- `components/`: composants UI (login, dashboards, composants partages)
- `services/`: appels HTTP vers backend
- `models/`: types/interfaces TS
- `guards/`: protection des routes
- `interceptors/`: enrichissement requetes HTTP

### 8.2 Routing et profils

Routes principales:

- `/login`
- `/agence/dashboard`
- `/support/dashboard`
- `/admin/dashboard`

Protection:

- `authGuard`: verifie authentification
- `roleGuard`: verifie le role attendu

### 8.3 Auth frontend

Fichier:

- `services/auth.service.ts`

Comportement actuel:

- login recupere token JWT
- stockage du token + profil dans `localStorage`
- interceptor ajoute `Authorization: Bearer ...`

### 8.4 Services metier frontend

- `services/incident.service.ts`: incidents, MTTR, types/domaines, REX, messages
- `services/admin.service.ts`: administration utilisateurs/roles/agences/domaines/types

## 9. Flux end-to-end

1. Utilisateur se connecte via frontend (`/api/auth/login`)
2. Backend valide credentials et renvoie JWT
3. Frontend stocke token et profil localement
4. Chaque requete API envoie `Authorization: Bearer <JWT>` via interceptor
5. Backend valide JWT dans `JwtAuthFilter`
6. Controle d acces applique par `@PreAuthorize`
7. Controller -> Service -> Repository -> PostgreSQL
8. Retour DTO vers frontend pour affichage

## 10. Deploiement preprod

Document existant:

- `docs/preprod-iis-deployment.md`

Synthese:

- Frontend servi en statique sur IIS
- Backend Spring Boot lance en Java 21
- PostgreSQL comme base de donnees
- Possibilite reverse proxy IIS pour exposer front + API sous une meme URL

## 11. Points techniques importants

- Architecture separee frontend/backend
- Securite basee JWT + roles + privileges
- Base evolutive via Flyway
- API structuree en couches (controller/service/repository)
- Frontend route par role avec guard + interceptor

## 12. Suggestions d amelioration (optionnel)

- Extraire URLs API frontend vers fichier d environnement Angular
- Migrer token `localStorage` vers cookie HttpOnly Secure
- Ajouter endpoint de healthcheck backend
- Ajouter tests d integration backend et tests e2e frontend
- Documenter tous les endpoints (OpenAPI/Swagger)
