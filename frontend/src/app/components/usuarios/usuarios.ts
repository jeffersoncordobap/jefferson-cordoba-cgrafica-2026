import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { ButtonDirective } from 'primeng/button';
import { MessageModule } from 'primeng/message';

import { UsuarioService } from '../../services/usuario';
import { CargoUsuario, EstadoUsuario, Usuario } from '../../interfaces/usuario';

@Component({
  selector: 'app-usuarios',
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    TagModule,
    ButtonDirective,
    MessageModule
  ],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css'
})
export class UsuariosComponent implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly router = inject(Router);

  usuarios = signal<Usuario[]>([]);
  usuarioDialog = signal<boolean>(false);
  esEdicion = signal<boolean>(false);
  cargando = signal<boolean>(false);

  mensajeExito = signal<string>('');
  mensajeError = signal<string>('');
  mensajeDialogo = signal<string>('');
  usuarioSesion = signal<string>('');

  cargos: CargoUsuario[] = ['Doctor', 'Especialista', 'Administrativo'];
  estados: EstadoUsuario[] = ['Activado', 'Desactivado'];

  usuarioForm = signal<Usuario>(this.crearUsuarioVacio());

  ngOnInit(): void {
    const activo = localStorage.getItem('usuarioActivo');
    if (!activo) {
      this.router.navigate(['/']);
      return;
    }
    this.usuarioSesion.set(activo);
    this.cargarUsuarios();
  }

  private crearUsuarioVacio(): Usuario {
    return {
      identificacion: '',
      nombre: '',
      apellido: '',
      email: '',
      cargo: 'Doctor',
      telefono: '',
      usuario: '',
      password: '',
      estado: 'Activado'
    };
  }

  cargarUsuarios(): void {
    this.cargando.set(true);
    this.usuarioService.obtenerTodos().subscribe({
      next: (lista) => {
        this.usuarios.set(lista);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.mensajeError.set(err.error?.detail || 'Error al cargar la lista de usuarios.');
      }
    });
  }

  abrirNuevo(): void {
    this.mensajeDialogo.set('');
    this.esEdicion.set(false);
    this.usuarioForm.set(this.crearUsuarioVacio());
    this.usuarioDialog.set(true);
  }

  abrirEditar(u: Usuario): void {
    this.mensajeDialogo.set('');
    this.esEdicion.set(true);
    this.usuarioForm.set({ ...u });
    this.usuarioDialog.set(true);
  }

  cerrarDialogo(): void {
    this.usuarioDialog.set(false);
    this.mensajeDialogo.set('');
  }

  actualizarCampo<K extends keyof Usuario>(campo: K, valor: Usuario[K]): void {
    this.usuarioForm.update((actual) => ({
      ...actual,
      [campo]: valor
    }));
  }

  guardarUsuario(): void {
    this.mensajeDialogo.set('');
    this.mensajeExito.set('');
    this.mensajeError.set('');

    const datos = this.usuarioForm();

    if (
      !datos.identificacion.trim() ||
      !datos.nombre.trim() ||
      !datos.apellido.trim() ||
      !datos.email.trim() ||
      !datos.cargo ||
      !datos.telefono.trim() ||
      !datos.usuario.trim() ||
      !datos.password.trim()
    ) {
      this.mensajeDialogo.set('Todos los campos son obligatorios.');
      return;
    }

    if (this.esEdicion()) {
      this.usuarioService.actualizar(datos.identificacion, datos).subscribe({
        next: (res) => {
          this.mensajeExito.set(res.mensaje || 'Usuario actualizado correctamente.');
          this.usuarioDialog.set(false);
          this.cargarUsuarios();
        },
        error: (err) => {
          this.mensajeDialogo.set(err.error?.detail || 'Error al actualizar el usuario.');
        }
      });
    } else {
      this.usuarioService.crear(datos).subscribe({
        next: (res) => {
          this.mensajeExito.set(res.mensaje || 'Usuario creado correctamente.');
          this.usuarioDialog.set(false);
          this.cargarUsuarios();
        },
        error: (err) => {
          this.mensajeDialogo.set(err.error?.detail || 'Error al crear el usuario.');
        }
      });
    }
  }

  alternarEstado(u: Usuario): void {
    this.mensajeExito.set('');
    this.mensajeError.set('');

    const nuevoEstado: EstadoUsuario = u.estado === 'Activado' ? 'Desactivado' : 'Activado';

    this.usuarioService.cambiarEstado(u.identificacion, nuevoEstado).subscribe({
      next: (res) => {
        this.mensajeExito.set(res.mensaje || `Estado cambiado a ${nuevoEstado}.`);
        this.cargarUsuarios();
      },
      error: (err) => {
        this.mensajeError.set(err.error?.detail || 'No se pudo cambiar el estado del usuario.');
      }
    });
  }

  eliminarUsuario(u: Usuario): void {
    this.mensajeExito.set('');
    this.mensajeError.set('');

    if (!confirm(`¿Está seguro de eliminar al usuario ${u.nombre} ${u.apellido} (${u.identificacion})?`)) {
      return;
    }

    this.usuarioService.eliminar(u.identificacion).subscribe({
      next: (res) => {
        this.mensajeExito.set(res.mensaje || 'Usuario eliminado correctamente.');
        this.cargarUsuarios();
      },
      error: (err) => {
        this.mensajeError.set(err.error?.detail || 'Error al eliminar el usuario.');
      }
    });
  }

  cerrarSesion(): void {
    localStorage.removeItem('usuarioActivo');
    this.router.navigate(['/']);
  }
}