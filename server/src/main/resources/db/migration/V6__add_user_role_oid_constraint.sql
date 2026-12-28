ALTER TABLE users
ADD CONSTRAINT users_role_organization_check
CHECK (role IN ('ROOT', 'COLLECTOR') OR organization_id IS NOT NULL);