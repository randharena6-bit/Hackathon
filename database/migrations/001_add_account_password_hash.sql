-- À exécuter seulement si database/schema.sql a déjà été appliqué.
ALTER TABLE compte ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Les comptes existants doivent définir un nouveau mot de passe avant connexion.
