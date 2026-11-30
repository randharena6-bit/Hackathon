-- Schéma initial PostgreSQL pour l'application de protection familiale.
-- Montants stockés en Ariary (MGA), sans décimales.

BEGIN;

CREATE TABLE menage (
    id_menage BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom TEXT NOT NULL,
    region TEXT,
    localite TEXT,
    date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE personne (
    id_personne BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_menage BIGINT NOT NULL REFERENCES menage(id_menage) ON DELETE RESTRICT,
    nom TEXT NOT NULL,
    telephone TEXT,
    lien_avec_responsable TEXT,
    date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT personne_id_et_menage_uq UNIQUE (id_personne, id_menage)
);

CREATE TABLE compte (
    id_compte BIGINT GENERATED ALW  AYS AS IDENTITY PRIMARY KEY,
    id_personne BIGINT NOT NULL UNIQUE REFERENCES personne(id_personne) ON DELETE RESTRICT,
    telephone_connexion TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role_application TEXT NOT NULL
        CHECK (role_application IN ('ADHERENT', 'RELAIS', 'ADMIN')),
    actif BOOLEAN NOT NULL DEFAULT TRUE,
    date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE comite (
    id_comite BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom TEXT NOT NULL,
    localite TEXT NOT NULL,
    actif BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE membre_comite (
    id_comite BIGINT NOT NULL REFERENCES comite(id_comite) ON DELETE RESTRICT,
    id_personne BIGINT NOT NULL REFERENCES personne(id_personne) ON DELETE RESTRICT,
    role TEXT NOT NULL CHECK (role IN ('PRESIDENT', 'MEMBRE', 'TRESORIER')),
    actif BOOLEAN NOT NULL DEFAULT TRUE,
    date_ajout TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id_comite, id_personne)
);

CREATE TABLE cotisation (
    id_cotisation BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_menage BIGINT NOT NULL REFERENCES menage(id_menage) ON DELETE RESTRICT,
    montant_du BIGINT NOT NULL CHECK (montant_du > 0),
    date_echeance DATE,
    statut TEXT NOT NULL DEFAULT 'A_PAYER'
        CHECK (statut IN ('A_PAYER', 'EN_COURS', 'PAYEE', 'ANNULEE')),
    date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE demande_aide (
    id_demande BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_menage BIGINT NOT NULL REFERENCES menage(id_menage) ON DELETE RESTRICT,
    id_personne_concernee BIGINT NOT NULL REFERENCES personne(id_personne) ON DELETE RESTRICT,
    id_comite BIGINT REFERENCES comite(id_comite) ON DELETE RESTRICT,
    type_evenement TEXT NOT NULL CHECK (type_evenement IN ('HOSPITALISATION', 'MATERNITE', 'CLIMAT')),
    montant_demande BIGINT CHECK (montant_demande IS NULL OR montant_demande > 0),
    statut TEXT NOT NULL DEFAULT 'SOUMISE'
        CHECK (statut IN ('SOUMISE', 'EN_EXAMEN', 'VALIDEE', 'REFUSEE', 'VERSEE', 'ANNULEE')),
    date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- La personne concernée doit appartenir au ménage demandeur.
    CONSTRAINT demande_personne_du_menage_fk
        FOREIGN KEY (id_personne_concernee, id_menage)
        REFERENCES personne(id_personne, id_menage)
        DEFERRABLE INITIALLY IMMEDIATE
);

CREATE TABLE historique_demande (
    id_evenement BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_demande BIGINT NOT NULL REFERENCES demande_aide(id_demande) ON DELETE RESTRICT,
    id_compte BIGINT REFERENCES compte(id_compte) ON DELETE SET NULL,
    statut TEXT NOT NULL
        CHECK (statut IN ('SOUMISE', 'EN_EXAMEN', 'VALIDEE', 'REFUSEE', 'VERSEE', 'ANNULEE')),
    commentaire TEXT,
    date_evenement TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE versement (
    id_versement BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_demande BIGINT NOT NULL REFERENCES demande_aide(id_demande) ON DELETE RESTRICT,
    montant BIGINT NOT NULL CHECK (montant > 0),
    telephone_beneficiaire TEXT NOT NULL,
    statut TEXT NOT NULL DEFAULT 'EN_ATTENTE'
        CHECK (statut IN ('EN_ATTENTE', 'CONFIRME', 'ECHEC', 'ANNULE')),
    date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE paiement (
    id_paiement BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_cotisation BIGINT REFERENCES cotisation(id_cotisation) ON DELETE RESTRICT,
    id_versement BIGINT REFERENCES versement(id_versement) ON DELETE RESTRICT,
    prestataire TEXT NOT NULL,
    reference_prestataire TEXT,
    cle_idempotence TEXT NOT NULL,
    montant BIGINT NOT NULL CHECK (montant > 0),
    statut TEXT NOT NULL DEFAULT 'EN_ATTENTE'
        CHECK (statut IN ('INITIE', 'EN_ATTENTE', 'CONFIRME', 'ECHEC', 'ANNULE')),
    date_confirmation TIMESTAMPTZ,
    date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- Un paiement correspond soit à une cotisation, soit à un versement.
    CONSTRAINT paiement_une_cible_ck
        CHECK ((id_cotisation IS NOT NULL AND id_versement IS NULL)
            OR (id_cotisation IS NULL AND id_versement IS NOT NULL)),
    CONSTRAINT paiement_idempotence_uq UNIQUE (prestataire, cle_idempotence),
    CONSTRAINT paiement_reference_uq UNIQUE (prestataire, reference_prestataire)
);

CREATE INDEX personne_menage_idx ON personne(id_menage);
CREATE INDEX membre_comite_personne_idx ON membre_comite(id_personne);
CREATE INDEX cotisation_menage_statut_idx ON cotisation(id_menage, statut);
CREATE INDEX demande_menage_date_idx ON demande_aide(id_menage, date_creation DESC);
CREATE INDEX demande_comite_statut_idx ON demande_aide(id_comite, statut);
CREATE INDEX historique_demande_date_idx ON historique_demande(id_demande, date_evenement);
CREATE INDEX versement_demande_idx ON versement(id_demande);
CREATE INDEX paiement_cotisation_idx ON paiement(id_cotisation);
CREATE INDEX paiement_versement_idx ON paiement(id_versement);
CREATE INDEX paiement_statut_idx ON paiement(statut);

COMMIT;
