-- =============================================
-- WrtTv PostgreSQL Database Schema
-- Version: 1.0
-- Compatible with: Neon PostgreSQL, Standard PostgreSQL
-- =============================================

-- Drop existing tables if they exist (for fresh install)
DROP TABLE IF EXISTS personnel_definitions CASCADE;
DROP TABLE IF EXISTS machine_definitions CASCADE;
DROP TABLE IF EXISTS process_definitions CASCADE;
DROP TABLE IF EXISTS erp_connections CASCADE;
DROP TABLE IF EXISTS companies CASCADE;

-- =============================================
-- ERP Connections Table
-- ERP sistemlerinin SQL bağlantı bilgileri
-- =============================================
CREATE TABLE erp_connections (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    server VARCHAR(200) NOT NULL,
    database_name VARCHAR(100) NOT NULL,
    username VARCHAR(50),
    password VARCHAR(200),
    auth_type INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_tested_at TIMESTAMP,
    last_test_success BOOLEAN
);

CREATE INDEX idx_erp_connections_name ON erp_connections(name);

-- =============================================
-- Companies Table
-- Firma tanımları
-- =============================================
CREATE TABLE companies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    address VARCHAR(500),
    phone VARCHAR(20),
    email VARCHAR(100),
    rental_duration_minutes INTEGER NOT NULL DEFAULT 60,
    default_erp_connection_id INTEGER REFERENCES erp_connections(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_companies_is_active ON companies(is_active);
CREATE INDEX idx_companies_name ON companies(name);

-- =============================================
-- Process Definitions Table
-- Proses kod tanımları
-- =============================================
CREATE TABLE process_definitions (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(200) NOT NULL,
    description VARCHAR(500),
    erp_process_code VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE(company_id, code)
);

CREATE INDEX idx_processes_company_id ON process_definitions(company_id);
CREATE INDEX idx_processes_code ON process_definitions(code);

-- =============================================
-- Machine Definitions Table
-- Makine tanımları
-- =============================================
CREATE TABLE machine_definitions (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(200) NOT NULL,
    description VARCHAR(500),
    erp_machine_code VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE(company_id, code)
);

CREATE INDEX idx_machines_company_id ON machine_definitions(company_id);
CREATE INDEX idx_machines_code ON machine_definitions(code);

-- =============================================
-- Personnel Definitions Table
-- Personel tanımları
-- =============================================
CREATE TABLE personnel_definitions (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(200) NOT NULL,
    department VARCHAR(100),
    erp_personnel_code VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE(company_id, code)
);

CREATE INDEX idx_personnel_company_id ON personnel_definitions(company_id);
CREATE INDEX idx_personnel_code ON personnel_definitions(code);

-- =============================================
-- Sample Data (for testing)
-- =============================================

-- Sample ERP Connection
INSERT INTO erp_connections (name, server, database_name, username, password, auth_type)
VALUES ('Demo ERP', 'localhost', 'erp_demo', 'sa', 'demo123', 1);

-- Sample Company
INSERT INTO companies (name, address, phone, email, rental_duration_minutes, default_erp_connection_id)
VALUES ('Demo Firma', 'Istanbul / Turkiye', '02125551234', 'info@demofirma.com', 30, 1);

-- Sample Processes
INSERT INTO process_definitions (company_id, code, name, description, erp_process_code)
VALUES 
    (1, 'PRS001', 'Kesim', 'Kesim prosesi', 'KESIM'),
    (1, 'PRS002', 'Dikim', 'Dikim prosesi', 'DIKIM'),
    (1, 'PRS003', 'Kalite Kontrol', 'Kalite kontrol prosesi', 'KK');

-- Sample Machines
INSERT INTO machine_definitions (company_id, code, name, description, erp_machine_code)
VALUES 
    (1, 'MCH001', 'CNC Kesim Makinesi 1', 'CNC Kesim makinesi', 'CNC-001'),
    (1, 'MCH002', 'Dikis Makinesi 1', 'Dikis makinesi', 'DK-MCH-001'),
    (1, 'MCH003', 'Dikis Makinesi 2', 'Dikis makinesi', 'DK-MCH-002');

-- Sample Personnel
INSERT INTO personnel_definitions (company_id, code, name, department, erp_personnel_code)
VALUES 
    (1, 'PRS001', 'Ahmet Yilmaz', 'Uretim', 'PER-001'),
    (1, 'PRS002', 'Mehmet Demir', 'Uretim', 'PER-002'),
    (1, 'PRS003', 'Ayse Kaya', 'Kalite Kontrol', 'PER-003');
