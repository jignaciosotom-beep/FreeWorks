import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  Cliente,
  Proyecto,
  Entregable,
  Comentario,
  Resumen
} from '../models/freeworks';

@Injectable({ providedIn: 'root' })
export class FreeworksService {
  private http = inject(HttpClient);
  private api = '/api';

  obtenerClientes() {
    return this.http.get<Cliente[]>(`${this.api}/clientes/`);
  }

  crearCliente(datos: Partial<Cliente>) {
    return this.http.post<Cliente>(`${this.api}/clientes/`, datos);
  }

  obtenerProyectos(filtros: Record<string, string> = {}) {
    let params = new HttpParams();

    for (const [clave, valor] of Object.entries(filtros)) {
      if (valor) {
        params = params.set(clave, valor);
      }
    }

    return this.http.get<Proyecto[]>(
      `${this.api}/proyectos/`, { params }
    );
  }

  crearProyecto(datos: Partial<Proyecto>) {
    return this.http.post<Proyecto>(
      `${this.api}/proyectos/`, datos
    );
  }

  actualizarProyecto(id: number, datos: Partial<Proyecto>) {
    return this.http.patch<Proyecto>(
      `${this.api}/proyectos/${id}/`, datos
    );
  }

  crearEntregable(datos: Partial<Entregable>) {
    return this.http.post<Entregable>(
      `${this.api}/entregables/`, datos
    );
  }

  actualizarEntregable(id: number, datos: Partial<Entregable>) {
    return this.http.patch<Entregable>(
      `${this.api}/entregables/${id}/`, datos
    );
  }

  crearComentario(datos: Partial<Comentario>) {
    return this.http.post<Comentario>(
      `${this.api}/comentarios/`, datos
    );
  }

  obtenerResumen() {
    return this.http.get<Resumen>(
      `${this.api}/proyectos/resumen/`
    );
  }

  obtenerAtrasados() {
    return this.http.get<Entregable[]>(
      `${this.api}/entregables/atrasados/`
    );
  }
}
