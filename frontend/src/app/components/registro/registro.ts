import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ButtonDirective } from 'primeng/button';
import { MessageModule } from 'primeng/message';

import { UsuarioService } from '../../services/usuario';
import { CargoUsuario, Usuario } from '../../interfaces/usuario';

@Component({
  selector: 'app-registro',
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    SelectModule,
    ButtonDirective,
    MessageModule
  ],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class RegistroComponent {
  private readonly usuarioService = inject(UsuarioService);
  private readonly router = inject(Router);

  cargos: CargoUsuario[] = ['Doctor', 'Especialista', 'Administrativo'];

  identificacion = signal<string>('');
  nombre = signal<string>('');
  apellido = signal<string>('');
  email = signal<string>('');
  cargo = signal<CargoUsuario>('Doctor');
  telefono = signal<string>('');
  usuario = signal<string>('');
  password = signal<string>('');

  errorMensaje = signal<string>('');
  exitoMensaje = signal<string>('');
  cargando = signal<boolean>(false);

  registrarUsuario(): void {
    this.errorMensaje.set('');
    this.exitoMensaje.set('');

    if (
      !this.identificacion().trim() ||
      !this.nombre().trim() ||
      !this.apellido().trim() ||
      !this.email().trim() ||
      !this.cargo() ||
      !this.telefono().trim() ||
      !this.usuario().trim() ||
      !this.password().trim()
    ) {
      this.errorMensaje.set('Todos los campos son obligatorios. Por favor complete el formulario.');
      return;
    }

    const nuevoUsuario: Usuario = {
      identificacion: this.identificacion().trim(),
      nombre: this.nombre().trim(),
      apellido: this.apellido().trim(),
      email: this.email().trim(),
      cargo: this.cargo(),
      telefono: this.telefono().trim(),
      usuario: this.usuario().trim(),
      password: this.password(),
      estado: 'Activado'
    };

    this.cargando.set(true);

    this.usuarioService.crear(nuevoUsuario).subscribe({
      next: () => {
        this.cargando.set(false);
        this.exitoMensaje.set('Usuario registrado correctamente. Redirigiendo al inicio de sesión...');
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 1500);
      },
      error: (err) => {
        this.cargando.set(false);
        const detalle = err.error?.detail || 'No se pudo registrar el usuario. Verifique los datos.';
        this.errorMensaje.set(detalle);
      }
    });
  }

  volverALogin(): void {
    this.router.navigate(['/']);
  }
}