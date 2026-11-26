import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Usuario, EstadoUsuario } from '../interfaces/usuario';
import { LoginRequest, LoginResponse } from '../interfaces/login-request';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8000';

  login(datos: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, datos);
  }

  obtenerTodos(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.apiUrl}/usuarios`);
  }

  obtenerPorId(identificacion: string): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/usuarios/${identificacion}`);
  }

  crear(usuario: Usuario): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${this.apiUrl}/usuarios`, usuario);
  }

  actualizar(identificacion: string, usuario: Usuario): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(`${this.apiUrl}/usuarios/${identificacion}`, usuario);
  }

  eliminar(identificacion: string): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.apiUrl}/usuarios/${identificacion}`);
  }

  cambiarEstado(identificacion: string, estado: EstadoUsuario): Observable<{ mensaje: string }> {
    return this.http.patch<{ mensaje: string }>(`${this.apiUrl}/usuarios/${identificacion}/estado`, {
      estado
    });
  }
}