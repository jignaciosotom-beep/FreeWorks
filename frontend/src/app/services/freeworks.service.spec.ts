import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';
import { FreeworksService } from './freeworks.service';

describe('FreeworksService', () => {
  let servicio: FreeworksService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    servicio = TestBed.inject(FreeworksService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('debe consultar los clientes', () => {
    servicio.obtenerClientes().subscribe();
    const req = http.expectOne('/api/clientes/');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('debe aplicar filtros de proyectos', () => {
    servicio.obtenerProyectos({
      estado: 'en_progreso',
      prioridad: 'alta',
      buscar: ''
    }).subscribe();

    const req = http.expectOne(r =>
      r.url === '/api/proyectos/'
    );

    expect(req.request.params.get('estado')).toBe('en_progreso');
    expect(req.request.params.get('prioridad')).toBe('alta');
    expect(req.request.params.has('buscar')).toBe(false);
    req.flush([]);
  });

  it('debe registrar un cliente', () => {
    const datos = {
      nombre: 'Cliente de prueba',
      correo: 'prueba@example.com'
    };

    servicio.crearCliente(datos).subscribe();

    const req = http.expectOne('/api/clientes/');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush({ id: 1, ...datos });
  });

  it('debe actualizar el estado de un proyecto', () => {
    servicio.actualizarProyecto(1, {
      estado: 'finalizado'
    }).subscribe();

    const req = http.expectOne('/api/proyectos/1/');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body.estado).toBe('finalizado');
    req.flush({});
  });

  it('debe actualizar un entregable', () => {
    servicio.actualizarEntregable(1, {
      completado: true
    }).subscribe();

    const req = http.expectOne('/api/entregables/1/');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body.completado).toBe(true);
    req.flush({});
  });

  it('debe consultar el resumen', () => {
    servicio.obtenerResumen().subscribe();
    const req = http.expectOne('/api/proyectos/resumen/');
    expect(req.request.method).toBe('GET');
    req.flush({ total: 5 });
  });

  it('debe consultar los entregables atrasados', () => {
    servicio.obtenerAtrasados().subscribe();
    const req = http.expectOne('/api/entregables/atrasados/');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });
});
