export type CargoUsuario = 'Doctor' | 'Especialista' | 'Administrativo';
export type EstadoUsuario = 'Activado' | 'Desactivado';

export interface Usuario {
  identificacion: string;
  nombre: string;
  apellido: string;
  email: string;
  cargo: CargoUsuario;
  telefono: string;
  usuario: string;
  password: string;
  estado: EstadoUsuario;
}
