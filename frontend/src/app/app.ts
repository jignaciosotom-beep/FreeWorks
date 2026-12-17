import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { FreeworksService } from './services/freeworks.service';
import { Cliente, Proyecto, Entregable, Resumen } from './models/freeworks';
import { EstadisticaComponent } from './components/estadistica';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, EstadisticaComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private servicio = inject(FreeworksService);

  proyectos = signal<Proyecto[]>([]);
  clientes = signal<Cliente[]>([]);
  atrasados = signal<Entregable[]>([]);
  error = signal('');
  cargando = signal(true);

  resumen = signal<Resumen>({
    total: 0,
    pendientes: 0,
    en_progreso: 0,
    finalizados: 0,
    atrasados: 0,
    progreso_promedio: 0
  });

  buscar = '';
  cliente = '';
  estado = '';
  prioridad = '';

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set('');

    forkJoin({
      proyectos: this.servicio.obtenerProyectos({
        buscar: this.buscar,
        cliente: this.cliente,
        estado: this.estado,
        prioridad: this.prioridad
      }),
      clientes: this.servicio.obtenerClientes(),
      resumen: this.servicio.obtenerResumen(),
      atrasados: this.servicio.obtenerAtrasados()
    }).subscribe({
      next: datos => {
        this.proyectos.set(datos.proyectos);
        this.clientes.set(datos.clientes);
        this.resumen.set(datos.resumen);
        this.atrasados.set(datos.atrasados);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo conectar con el servidor. Verifica que Django este iniciado.');
        this.cargando.set(false);
      }
    });
  }

  limpiar() {
    this.buscar = '';
    this.cliente = '';
    this.estado = '';
    this.prioridad = '';
    this.cargar();
  }

  etiqueta(estado: string): string {
    const nombres: Record<string, string> = {
      pendiente: 'Pendiente',
      en_progreso: 'En progreso',
      finalizado: 'Finalizado',
      atrasado: 'Atrasado'
    };
    return nombres[estado] || estado;
  }

  cambiarEstado(proyecto: Proyecto, estado: string) {
    this.servicio.actualizarProyecto(proyecto.id, { estado }).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo actualizar el estado.')
    });
  }

  cambiarEntregable(entregable: Entregable) {
    this.servicio.actualizarEntregable(entregable.id, {
      completado: !entregable.completado
    }).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo actualizar el entregable.')
    });
  }
}
