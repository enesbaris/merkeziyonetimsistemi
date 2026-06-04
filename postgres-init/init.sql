DROP PROCEDURE IF EXISTS log_system_event(VARCHAR, INTEGER, JSONB);
DROP PROCEDURE IF EXISTS log_system_event(TEXT, INTEGER, JSONB);

CREATE TABLE IF NOT EXISTS groups (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    metadata JSONB DEFAULT '{"can_create": true, "can_read": true, "can_update": true, "can_delete": true, "ogrenci_listesi": false, "isletme_paneli": false, "dosya_yukleme": true, "ai_analiz": true}'
);

CREATE TABLE IF NOT EXISTS system_logs (
    id SERIAL PRIMARY KEY,
    action_type TEXT,
    actor_id INTEGER,
    details JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dynamic_contents (
    id SERIAL PRIMARY KEY,
    content_type VARCHAR(50),
    value JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE PROCEDURE log_system_event(
    p_action_type TEXT,
    p_actor_id INTEGER,
    p_details JSONB
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO system_logs (action_type, actor_id, details, created_at)
    VALUES (p_action_type, p_actor_id, p_details, NOW());
END;
$$;

CREATE OR REPLACE FUNCTION audit_group_changes()
RETURNS TRIGGER AS $$
BEGIN
    CALL log_system_event('TRIGGER_ACTION_GROUP_UPDATE', 1, row_to_json(NEW)::jsonb);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS group_update_trigger ON groups;
CREATE TRIGGER group_update_trigger
AFTER UPDATE ON groups
FOR EACH ROW
EXECUTE FUNCTION audit_group_changes();

INSERT INTO groups (name) VALUES ('öğrenci') ON CONFLICT (name) DO NOTHING;
INSERT INTO groups (name) VALUES ('okul') ON CONFLICT (name) DO NOTHING;
INSERT INTO groups (name) VALUES ('işletme') ON CONFLICT (name) DO NOTHING;