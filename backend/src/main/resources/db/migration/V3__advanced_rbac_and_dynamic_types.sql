-- Robust Dynamic RBAC and Domain Migration
-- This script handles partial execution by using IF NOT EXISTS and checking column existence

-- Dynamic Incident Types
CREATE TABLE IF NOT EXISTS incident_type (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
);

-- Domains
CREATE TABLE IF NOT EXISTS domaine (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
);

-- Privileges
CREATE TABLE IF NOT EXISTS privilege (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
);

-- Role-Privilege Many-to-Many
CREATE TABLE IF NOT EXISTS role_privilege (
    role_id INTEGER NOT NULL REFERENCES role(id) ON DELETE CASCADE,
    privilege_id INTEGER NOT NULL REFERENCES privilege(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, privilege_id)
);

-- Update Utilistateur to include Domaine
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='utilisateur' AND column_name='domaine_id') THEN
        ALTER TABLE utilisateur ADD COLUMN domaine_id INTEGER REFERENCES domaine(id);
    END IF;
END $$;

-- Migration of existing Incident Types
INSERT INTO incident_type (name) SELECT 'COB' WHERE NOT EXISTS (SELECT 1 FROM incident_type WHERE name = 'COB');
INSERT INTO incident_type (name) SELECT 'INTERFACE' WHERE NOT EXISTS (SELECT 1 FROM incident_type WHERE name = 'INTERFACE');
INSERT INTO incident_type (name) SELECT 'PAIEMENT' WHERE NOT EXISTS (SELECT 1 FROM incident_type WHERE name = 'PAIEMENT');

-- Update Incident table
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='incident' AND column_name='domaine_id') THEN
        ALTER TABLE incident ADD COLUMN domaine_id INTEGER REFERENCES domaine(id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='incident' AND column_name='type_id') THEN
        ALTER TABLE incident ADD COLUMN type_id INTEGER REFERENCES incident_type(id);
    END IF;
END $$;

-- Link existing incidents to the new type_id
UPDATE incident SET type_id = (SELECT id FROM incident_type WHERE name = incident.type)
WHERE type_id IS NULL AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='incident' AND column_name='type');

-- Finalizing type_id and dropping old type (only if OLD type exists)
DO $$ 
BEGIN 
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='incident' AND column_name='type') THEN
        UPDATE incident SET type_id = (SELECT id FROM incident_type WHERE name = 'COB') WHERE type_id IS NULL; -- fallback
        ALTER TABLE incident ALTER COLUMN type_id SET NOT NULL;
        ALTER TABLE incident DROP COLUMN type;
    END IF;
END $$;

-- Seed some domains
INSERT INTO domaine (name) SELECT 'TECH-INFRA' WHERE NOT EXISTS (SELECT 1 FROM domaine WHERE name = 'TECH-INFRA');
INSERT INTO domaine (name) SELECT 'APPLI-T24' WHERE NOT EXISTS (SELECT 1 FROM domaine WHERE name = 'APPLI-T24');
INSERT INTO domaine (name) SELECT 'PAIEMENT-INTERFACE' WHERE NOT EXISTS (SELECT 1 FROM domaine WHERE name = 'PAIEMENT-INTERFACE');
INSERT INTO domaine (name) SELECT 'COB' WHERE NOT EXISTS (SELECT 1 FROM domaine WHERE name = 'COB');
INSERT INTO domaine (name) SELECT 'AUTRE' WHERE NOT EXISTS (SELECT 1 FROM domaine WHERE name = 'AUTRE');

-- Update any existing incidents to a default domain
UPDATE incident SET domaine_id = (SELECT id FROM domaine WHERE name = 'AUTRE') WHERE domaine_id IS NULL;

-- Default Privileges
INSERT INTO privilege (name) VALUES 
('REPORT_INCIDENT'), ('PROCESS_INCIDENT'), ('RESOLVE_INCIDENT'), ('CLOSE_INCIDENT'), 
('MANAGE_USERS'), ('MANAGE_TYPES'), ('MANAGE_DOMAINS'), ('MANAGE_ROLES')
ON CONFLICT (name) DO NOTHING;

-- Assign privileges (labels are ADMIN_DSI, SUPPORT_PROD, AGENCE_SIEGE)
INSERT INTO role_privilege (role_id, privilege_id) 
SELECT r.id, p.id FROM role r, privilege p WHERE r.label = 'ADMIN_DSI'
ON CONFLICT DO NOTHING;

INSERT INTO role_privilege (role_id, privilege_id)
SELECT r.id, p.id FROM role r, privilege p WHERE r.label = 'SUPPORT_PROD' AND p.name IN ('PROCESS_INCIDENT', 'RESOLVE_INCIDENT')
ON CONFLICT DO NOTHING;

INSERT INTO role_privilege (role_id, privilege_id)
SELECT r.id, p.id FROM role r, privilege p WHERE r.label = 'AGENCE_SIEGE' AND p.name IN ('REPORT_INCIDENT')
ON CONFLICT DO NOTHING;
