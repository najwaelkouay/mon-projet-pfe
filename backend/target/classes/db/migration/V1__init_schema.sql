CREATE TABLE agence (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    nom VARCHAR(255) NOT NULL,
    ville VARCHAR(255) NOT NULL
);

CREATE TABLE role (
    id SERIAL PRIMARY KEY,
    label VARCHAR(50) UNIQUE NOT NULL
);

INSERT INTO role (label) VALUES ('ADMIN_DSI'), ('SUPPORT_PROD'), ('AGENCE_SIEGE');

CREATE TABLE utilisateur (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INTEGER NOT NULL REFERENCES role(id),
    agence_id INTEGER NOT NULL REFERENCES agence(id)
);

CREATE TABLE incident (
    id SERIAL PRIMARY KEY,
    reference VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(50) NOT NULL,
    priorite VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP,
    created_by_id INTEGER NOT NULL REFERENCES utilisateur(id),
    handled_by_id INTEGER REFERENCES utilisateur(id)
);

CREATE TABLE knowledge_base_rex (
    id SERIAL PRIMARY KEY,
    error_code_t24 VARCHAR(100) NOT NULL,
    solution_text TEXT NOT NULL,
    script_content TEXT,
    incident_id INTEGER NOT NULL REFERENCES incident(id) UNIQUE
);
