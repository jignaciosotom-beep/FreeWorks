export interface Cliente {
  id: number;
  nombre: string;
  correo: string;
}

export interface Entregable {
  id: number;
  proyecto: number;
  nombre: string;
  descripcion: string;
  fecha_entrega: string;
  archivo: string;
  completado: boolean;
  atrasado: boolean;
}

export interface Comentario {
  id: number;
  proyecto: number;
  autor: string;
  contenido: string;
  fecha: string;
}

export interface Proyecto {
  id: number;
  cliente: number;
  cliente_nombre: string;
  nombre: string;
  descripcion: string;
  fecha_inicio: string;
  fecha_limite: string;
  estado: string;
  estado_actual: string;
  prioridad: string;
  progreso: number;
  entregables: Entregable[];
  comentarios: Comentario[];
}

export interface Resumen {
  total: number;
  pendientes: number;
  en_progreso: number;
  finalizados: number;
  atrasados: number;
  progreso_promedio: number;
}
