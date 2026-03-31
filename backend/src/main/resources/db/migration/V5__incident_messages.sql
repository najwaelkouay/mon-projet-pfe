CREATE TABLE IF NOT EXISTS incident_message (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    incident_id INTEGER NOT NULL REFERENCES incident(id) ON DELETE CASCADE,
    sender_id INTEGER NOT NULL REFERENCES utilisateur(id),
    attachment TEXT
);
