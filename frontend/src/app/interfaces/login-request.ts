import { EstadoUsuario } from './usuario';

export interface LoginRequest {
  identificacion: string;
  password: string;
}

export interface LoginResponse {
  mensaje: string;
  usuario: string;
  estado: EstadoUsuario;
}