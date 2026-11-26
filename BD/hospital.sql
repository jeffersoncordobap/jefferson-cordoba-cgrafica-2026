-- ==========================================
-- ELIMINAR BASE DE DATOS SI EXISTE
-- ==========================================
DROP DATABASE IF EXISTS db_jeffersonCordoba;

-- ==========================================
-- CREAR BASE DE DATOS
-- ==========================================
CREATE DATABASE db_jeffersonCordoba;

-- ==========================================
-- UTILIZAR BASE DE DATOS
-- ==========================================
USE db_jeffersonCordoba;

-- ==========================================
-- CREAR TABLA USUARIOS
-- ==========================================
CREATE TABLE Usuarios (
    identificacion VARCHAR(20) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    cargo ENUM('Doctor','Especialista','Administrativo') NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    usuario VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    estado ENUM('Activado','Desactivado') NOT NULL DEFAULT 'Activado'
);

-- ==========================================
-- USUARIO ADMINISTRADOR
-- ==========================================
INSERT INTO Usuarios (
    identificacion,
    nombre,
    apellido,
    email,
    cargo,
    telefono,
    usuario,
    password,
    estado
)
VALUES (
    '100000001',
    'Administrador',
    'Sistema',
    'admin@hospital.com',
    'Administrativo',
    '3000000000',
    'admin',
    'admin123',
    'Activado'
);

-- ==========================================
-- REGISTROS DE PRUEBA
-- ==========================================
INSERT INTO Usuarios (
    identificacion,
    nombre,
    apellido,
    email,
    cargo,
    telefono,
    usuario,
    password,
    estado
)
VALUES
(
    '100000002',
    'Juan',
    'Perez',
    'juan.perez@hospital.com',
    'Doctor',
    '3001111111',
    'jperez',
    '12345',
    'Activado'
),
(
    '100000003',
    'Maria',
    'Gomez',
    'maria.gomez@hospital.com',
    'Especialista',
    '3002222222',
    'mgomez',
    '12345',
    'Activado'
),
(
    '100000004',
    'Carlos',
    'Rodriguez',
    'carlos.rodriguez@hospital.com',
    'Administrativo',
    '3003333333',
    'crodriguez',
    '12345',
    'Desactivado'
),
(
    '100000005',
    'Ana',
    'Martinez',
    'ana.martinez@hospital.com',
    'Doctor',
    '3004444444',
    'amartinez',
    '12345',
    'Activado'
),
(
    '100000006',
    'Luis',
    'Hernandez',
    'luis.hernandez@hospital.com',
    'Especialista',
    '3005555555',
    'lhernandez',
    '12345',
    'Activado'
);

-- ==========================================
-- CONSULTAS DE VERIFICACION
-- ==========================================

-- Ver todos los usuarios
SELECT * FROM Usuarios;

-- Ver usuarios activos
SELECT *
FROM Usuarios
WHERE estado = 'Activado';

-- Ver usuarios desactivados
SELECT *
FROM Usuarios
WHERE estado = 'Desactivado';

-- Verificar el usuario administrador
SELECT *
FROM Usuarios
WHERE usuario = 'admin';