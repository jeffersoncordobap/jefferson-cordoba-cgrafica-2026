import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { InputTextModule } from 'primeng/inputtext';
import { ButtonDirective } from 'primeng/button';
import { MessageModule } from 'primeng/message';

import { UsuarioService } from '../../services/usuario';
import { LoginRequest } from '../../interfaces/login-request';

@Component({
  selector: 'app-login',
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    ButtonDirective,
    MessageModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  private readonly usuarioService = inject(UsuarioService);
  private readonly router = inject(Router);

  identificacion = signal<string>('');
  password = signal<string>('');
  errorMensaje = signal<string>('');
  cargando = signal<boolean>(false);

  iniciarSesion(): void {
    this.errorMensaje.set('');

    if (!this.identificacion().trim() || !this.password().trim()) {
      this.errorMensaje.set('Por favor ingrese su número de identificación y contraseña.');
      return;
    }

    const credenciales: LoginRequest = {
      identificacion: this.identificacion().trim(),
      password: this.password()
    };

    this.cargando.set(true);

    this.usuarioService.login(credenciales).subscribe({
      next: (respuesta) => {
        this.cargando.set(false);
        localStorage.setItem('usuarioActivo', respuesta.usuario);
        this.router.navigate(['/usuarios']);
      },
      error: (err) => {
        this.cargando.set(false);
        const detalle = err.error?.detail || 'Usuario o contraseña inválidos.';
        this.errorMensaje.set(detalle);
      }
    });
  }

  irARegistro(): void {
    this.router.navigate(['/registro']);
  }
}