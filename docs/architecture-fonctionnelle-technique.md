# Architecture fonctionnelle et technique

## 1. Objectif

Ce document presente la structure fonctionnelle et technique de l'application Ticketing.
Il sert de reference pour comprendre les usages metier, les composants applicatifs et les flux principaux entre le frontend, le backend et la base de donnees.

## 2. Architecture fonctionnelle

### 2.1 Vue metier globale

L'application couvre la gestion des incidents et des demandes de support autour de plusieurs profils utilisateur.

Les principaux domaines fonctionnels sont:

- authentification et gestion de session via JWT
- gestion des incidents de bout en bout
- administration des comptes, roles, privileges, agences et domaines
- base de connaissances / REX
- messagerie liee aux incidents

### 2.2 Acteurs fonctionnels

- Administrateur DSI: gere les utilisateurs, roles, privileges, agences, domaines et types d'incident.
- Support production: traite les incidents, met a jour leur statut et consulte l'historique.
- Agent agence: cree et suit ses incidents.

### 2.3 Parcours fonctionnels principaux

#### Authentification

1. L'utilisateur saisit ses identifiants dans l'interface web.
2. Le frontend envoie la demande de login au backend.
3. Le backend verifie les identifiants et renvoie un JWT.
4. Le frontend stocke le profil et oriente l'utilisateur vers le bon tableau de bord.

#### Gestion des incidents

1. L'utilisateur cree un incident depuis le portail web.
2. L'incident est enregistre avec une reference unique.
3. Le support peut faire progresser l'incident selon le workflow de traitement.
4. L'utilisateur suit l'etat, les echanges et la resolution.

#### Administration

1. L'administrateur consulte les listes de comptes, roles, agences et domaines.
2. Il cree ou modifie les donnees de reference.
3. Les changements impactent les droits d'acces et le filtrage fonctionnel dans l'application.

#### Base de connaissances

1. Un utilisateur reference un retour d'experience ou une solution connue.
2. Les entrees peuvent etre recherchees par code erreur.
3. Cela facilite la resolution repetitive des incidents similaires.

### 2.4 Regles metier principales

- Les actions visibles dependent du role authentifie.
- Les incidents suivent un cycle de vie controle par statut.
- L'acces aux donnees est filtre selon le profil, le domaine ou le perimetre de responsabilite.
- Les messages et pieces associees restent rattaches a l'incident concerné.

## 3. Architecture technique

### 3.1 Vue d'ensemble technique

L'application est organisee en deux couches applicatives principales:

- frontend Angular pour l'interface utilisateur
- backend Spring Boot pour l'API REST et la logique metier

La persistance repose sur une base PostgreSQL, avec gestion des evolutions de schema via Flyway.

### 3.2 Composants techniques

#### Frontend

- Framework: Angular
- Langage: TypeScript
- UI: composants, routes, guards et interceptors
- Rôle: affichage, navigation, appels HTTP et gestion locale du contexte utilisateur

#### Backend

- Framework: Spring Boot
- Langage: Java
- Rôle: exposition des API REST, orchestration metier, securite et acces aux donnees

#### Base de donnees

- SGBD: PostgreSQL
- Gestion du schema: migrations SQL Flyway
- Rôle: stockage des utilisateurs, incidents, messages, roles, privileges et donnees de reference

### 3.3 Stack applicative

Backend:

- Spring Boot Web
- Spring Security
- Spring Data JPA
- Validation
- Flyway
- MapStruct
- JWT via jjwt
- Lombok

Frontend:

- Angular
- RxJS
- TypeScript

Base de donnees:

- PostgreSQL

### 3.4 Organisation du backend

Le backend suit une architecture en couches:

- controller: expose les endpoints REST
- service: porte la logique metier
- repository: accede aux donnees via JPA
- entity: modele de persistance
- dto: modele d'echange API
- mapper: conversion entre DTO et entites
- security: JWT, filtre et configuration de securite
- exception: gestion globale des erreurs

### 3.5 Organisation du frontend

Le frontend est structure autour de:

- components: ecrans et blocs d'interface
- services: appels HTTP vers le backend
- guards: protection des routes selon le role
- interceptors: ajout des informations d'authentification dans les requetes
- models: types partages entre ecrans et services

### 3.6 Flux techniques principaux

#### Flux d'authentification

1. Le frontend envoie les identifiants au backend.
2. Le backend authentifie l'utilisateur.
3. Un JWT est emis et renvoye au frontend.
4. Les requetes suivantes utilisent ce token pour l'acces aux API.

#### Flux API metier

1. Le composant UI appelle un service Angular.
2. Le service envoie une requete HTTP vers l'API Spring Boot.
3. Le controller transmet au service metier.
4. Le service lit ou ecrit en base via les repositories JPA.
5. La reponse est mappee en DTO puis renvoyee au frontend.

#### Flux de persistence

1. Les changements de schema sont versionnes par Flyway.
2. Les entites JPA representent la structure logique de la base.
3. Hibernate verifie la cohérence du mapping au demarrage.

### 3.7 Securite technique

- Application stateless cote backend.
- Authentification par JWT dans l'en-tete Authorization.
- CORS autorise le frontend de developpement.
- Les routes sensibles sont protegees par roles.
- Le filtrage d'acces est complete par des controles metier cote service.

### 3.8 Integration de build et deploiement

- Le backend est empaquete en WAR.
- Le frontend est compile en fichiers statiques.
- En preproduction, le frontend peut etre servi via IIS.
- Le backend peut tourner dans un runtime Java separe.
- Un reverse proxy IIS peut relayer les appels API vers le backend.

## 4. Cartographie des principaux modules

| Domaine | Composant | Rôle |
| --- | --- | --- |
| Authentification | AuthController / AuthService | Login, emission du JWT, profil utilisateur |
| Incidents | IncidentController / IncidentService | Creation, suivi, workflow, statistiques |
| Administration | AdminController / AdminService | Gestion des referentiels et comptes |
| Base de connaissances | KnowledgeBaseController | REX et recherche |
| Messagerie | MessageController / MessageService | Echanges lies aux incidents |
| Securite | SecurityConfig / JwtAuthFilter | Protection des routes et validation du token |
| Persistence | Repositories JPA / Flyway | Acces donnees et evolution du schema |

## 5. Synthese

L'application repose sur une architecture classique en couches, avec un frontend Angular consommant une API REST Spring Boot securisee par JWT.
Le modele fonctionnel est centre sur la gestion des incidents, l'administration des referentiels et le support operationnel, tandis que la couche technique assure la separation des responsabilites, la traçabilite des donnees et une mise en production compatible IIS + runtime Java.