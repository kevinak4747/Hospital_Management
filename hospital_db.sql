-- =============================================
-- HOSPITAL DATABASE
-- =============================================

CREATE DATABASE IF NOT EXISTS hospital_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE hospital_db;

-- ---------------------------------------------
-- TABLE: room
-- Habitacions de l'hospital
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS room (
    id          INT(4)          NOT NULL,
    monitored   BIT(1)          NOT NULL DEFAULT 0,
    room_type   VARCHAR(20)     NOT NULL,
    PRIMARY KEY (id)
);

-- ---------------------------------------------
-- TABLE: patient
-- Pacients ingressats o en seguiment
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS patient (
    nif             VARCHAR(9)      NOT NULL,
    full_name       VARCHAR(80)     NOT NULL,
    age             INT(3)          NOT NULL,
    diagnosis       VARCHAR(50)     NOT NULL,
    monitored       BIT(1)          NOT NULL DEFAULT 0,
    urgency_level   INT(1)          NOT NULL DEFAULT 1,
    room_id         INT(4),
    PRIMARY KEY (nif),
    CONSTRAINT fk_patient_room
        FOREIGN KEY (room_id) REFERENCES room(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);

-- ---------------------------------------------
-- TABLE: action_log
-- Registre d'accions del sistema
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS action_log (
    id          INT(11)         NOT NULL AUTO_INCREMENT,
    timestamp   TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    action      VARCHAR(10)     NOT NULL,
    detail      VARCHAR(200),
    PRIMARY KEY (id)
);