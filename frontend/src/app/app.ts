import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';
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

  formulario = signal('');
  mensaje = signal('');
  errorFormulario = signal('');
  guardando = signal(false);
  proyectoId = 0;

  datosCliente = { nombre: '', correo: '' };

  datosProyecto = {
    cliente: 0,
    nombre: '',
    descripcion: '',
    fecha_inicio: '',
    fecha_limite: '',
    estado: 'pendiente',
    prioridad: 'media'
  };

  datosEntregable = {
    nombre: '',
    descripcion: '',
    fecha_entrega: '',
    archivo: ''
  };

  datosComentario = { autor: '', contenido: '' };

  abrirFormulario(tipo: string, proyecto?: Proyecto) {
    this.mensaje.set('');
    this.errorFormulario.set('');
    this.proyectoId = proyecto?.id || 0;
    this.datosCliente = { nombre: '', correo: '' };

    this.datosProyecto = {
      cliente: proyecto?.cliente || 0,
      nombre: proyecto?.nombre || '',
      descripcion: proyecto?.descripcion || '',
      fecha_inicio: proyecto?.fecha_inicio || '',
      fecha_limite: proyecto?.fecha_limite || '',
      estado: proyecto?.estado || 'pendiente',
      prioridad: proyecto?.prioridad || 'media'
    };

    this.datosEntregable = {
      nombre: '',
      descripcion: '',
      fecha_entrega: '',
      archivo: ''
    };

    this.datosComentario = { autor: '', contenido: '' };
    this.formulario.set(tipo);
  }

  cerrarFormulario() {
    this.formulario.set('');
    this.errorFormulario.set('');
  }

  guardar() {
    if (this.guardando()) return;

    this.errorFormulario.set('');

    if (this.formulario() === 'proyecto') {
      if (!this.datosProyecto.cliente) {
        this.errorFormulario.set('Selecciona un cliente.');
        return;
      }

      if (this.datosProyecto.fecha_limite < this.datosProyecto.fecha_inicio) {
        this.errorFormulario.set('La fecha limite no puede ser anterior a la fecha de inicio.');
        return;
      }
    }

    let peticion: Observable<unknown>;

    switch (this.formulario()) {
      case 'cliente':
        peticion = this.servicio.crearCliente(this.datosCliente);
        break;

      case 'proyecto':
        peticion = this.proyectoId
          ? this.servicio.actualizarProyecto(this.proyectoId, this.datosProyecto)
          : this.servicio.crearProyecto(this.datosProyecto);
        break;

      case 'entregable':
        peticion = this.servicio.crearEntregable({
          ...this.datosEntregable,
          proyecto: this.proyectoId
        });
        break;

      case 'comentario':
        peticion = this.servicio.crearComentario({
          ...this.datosComentario,
          proyecto: this.proyectoId
        });
        break;

      default:
        return;
    }

    this.guardando.set(true);

    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrarFormulario();
        this.mensaje.set('Informacion guardada correctamente.');
        this.cargar();
      },
      error: (err: any) => {
        this.guardando.set(false);
        const detalle = err.error;
        this.errorFormulario.set(
          detalle && typeof detalle === 'object'
            ? Object.entries(detalle)
                .map(([campo, valor]) => `${campo}: ${valor}`)
                .join(' | ')
            : 'No se pudo guardar. Revisa los datos ingresados.'
        );
      }
    });
  }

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


