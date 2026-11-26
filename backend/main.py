import os
import mysql.connector

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr

# ==========================================
# CARGAR VARIABLES DE ENTORNO
# ==========================================

load_dotenv()

# ==========================================
# CONFIGURAR FASTAPI
# ==========================================

app = FastAPI(
    title="Hospital API",
    description="Sistema de gestión de usuarios hospitalarios",
    version="1.0.0"
)

# ==========================================
# CORS PARA ANGULAR
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# ==========================================
# CONEXIÓN MYSQL
# ==========================================

def conectar():
    return mysql.connector.connect(
        host=os.getenv("MYSQL_HOST"),
        port=int(os.getenv("MYSQL_PORT")),
        user=os.getenv("MYSQL_USER"),
        password=os.getenv("MYSQL_PASSWORD"),
        database=os.getenv("MYSQL_DATABASE")
    )

# ==========================================
# MODELOS PYDANTIC
# ==========================================

class Usuario(BaseModel):
    identificacion: str
    nombre: str
    apellido: str
    email: EmailStr
    cargo: str
    telefono: str
    usuario: str
    password: str
    estado: str = "Activado"


class LoginRequest(BaseModel):
    identificacion: str
    password: str


class EstadoRequest(BaseModel):
    estado: str


# ==========================================
# LOGIN
# ==========================================

@app.post("/login")
def login(datos: LoginRequest):

    with conectar() as conn:
        with conn.cursor(dictionary=True) as cursor:

            cursor.execute(
                """
                SELECT *
                FROM Usuarios
                WHERE identificacion = %s
                """,
                (datos.identificacion,)
            )

            usuario = cursor.fetchone()

    if usuario is None:
        raise HTTPException(
            status_code=401,
            detail="Usuario no existe"
        )

    if usuario["password"] != datos.password:
        raise HTTPException(
            status_code=401,
            detail="Contraseña incorrecta"
        )

    if usuario["estado"] != "Activado":
        raise HTTPException(
            status_code=403,
            detail="Usuario desactivado"
        )

    return {
        "mensaje": "Login correcto",
        "usuario": usuario["nombre"],
        "estado": usuario["estado"]
    }

# ==========================================
# CREAR USUARIO
# ==========================================

@app.post("/usuarios")
def crear_usuario(usuario: Usuario):

    with conectar() as conn:
        with conn.cursor() as cursor:

            cursor.execute(
                """
                SELECT identificacion
                FROM Usuarios
                WHERE identificacion = %s
                """,
                (usuario.identificacion,)
            )

            if cursor.fetchone():

                raise HTTPException(
                    status_code=400,
                    detail="La identificación ya existe"
                )

            cursor.execute(
                """
                INSERT INTO Usuarios
                (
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
                (%s,%s,%s,%s,%s,%s,%s,%s,%s)
                """,
                (
                    usuario.identificacion,
                    usuario.nombre,
                    usuario.apellido,
                    usuario.email,
                    usuario.cargo,
                    usuario.telefono,
                    usuario.usuario,
                    usuario.password,
                    usuario.estado
                )
            )

            conn.commit()

    return {
        "mensaje": "Usuario creado correctamente"
    }

# ==========================================
# OBTENER TODOS
# ==========================================

@app.get("/usuarios")
def obtener_usuarios():

    with conectar() as conn:
        with conn.cursor(dictionary=True) as cursor:

            cursor.execute(
                """
                SELECT *
                FROM Usuarios
                ORDER BY nombre
                """
            )

            usuarios = cursor.fetchall()

    return usuarios

# ==========================================
# OBTENER POR IDENTIFICACION
# ==========================================

@app.get("/usuarios/{identificacion}")
def obtener_usuario(identificacion: str):

    with conectar() as conn:
        with conn.cursor(dictionary=True) as cursor:

            cursor.execute(
                """
                SELECT *
                FROM Usuarios
                WHERE identificacion = %s
                """,
                (identificacion,)
            )

            usuario = cursor.fetchone()

    if usuario is None:
        raise HTTPException(
            status_code=404,
            detail="Usuario no encontrado"
        )

    return usuario

# ==========================================
# ACTUALIZAR USUARIO
# ==========================================

@app.put("/usuarios/{identificacion}")
def actualizar_usuario(
    identificacion: str,
    usuario: Usuario
):

    with conectar() as conn:
        with conn.cursor() as cursor:

            cursor.execute(
                """
                SELECT identificacion
                FROM Usuarios
                WHERE identificacion = %s
                """,
                (identificacion,)
            )

            if cursor.fetchone() is None:

                raise HTTPException(
                    status_code=404,
                    detail="Usuario no encontrado"
                )

            cursor.execute(
                """
                UPDATE Usuarios
                SET
                    nombre=%s,
                    apellido=%s,
                    email=%s,
                    cargo=%s,
                    telefono=%s,
                    usuario=%s,
                    password=%s,
                    estado=%s
                WHERE identificacion=%s
                """,
                (
                    usuario.nombre,
                    usuario.apellido,
                    usuario.email,
                    usuario.cargo,
                    usuario.telefono,
                    usuario.usuario,
                    usuario.password,
                    usuario.estado,
                    identificacion
                )
            )

            conn.commit()

    return {
        "mensaje": "Usuario actualizado correctamente"
    }

# ==========================================
# ELIMINAR USUARIO
# ==========================================

@app.delete("/usuarios/{identificacion}")
def eliminar_usuario(identificacion: str):

    with conectar() as conn:
        with conn.cursor() as cursor:

            cursor.execute(
                """
                DELETE FROM Usuarios
                WHERE identificacion = %s
                """,
                (identificacion,)
            )

            if cursor.rowcount == 0:

                raise HTTPException(
                    status_code=404,
                    detail="Usuario no encontrado"
                )

            conn.commit()

    return {
        "mensaje": "Usuario eliminado correctamente"
    }

# ==========================================
# CAMBIAR ESTADO
# ==========================================

@app.patch("/usuarios/{identificacion}/estado")
def cambiar_estado(
    identificacion: str,
    datos: EstadoRequest
):

    if datos.estado not in ["Activado", "Desactivado"]:

        raise HTTPException(
            status_code=400,
            detail="Estado inválido"
        )

    with conectar() as conn:
        with conn.cursor() as cursor:

            cursor.execute(
                """
                UPDATE Usuarios
                SET estado = %s
                WHERE identificacion = %s
                """,
                (
                    datos.estado,
                    identificacion
                )
            )

            if cursor.rowcount == 0:

                raise HTTPException(
                    status_code=404,
                    detail="Usuario no encontrado"
                )

            conn.commit()

    return {
        "mensaje": f"Estado actualizado a {datos.estado}"
    }