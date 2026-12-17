import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { App } from './app';
import { FreeworksService } from './services/freeworks.service';

describe('FreeWorks App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        {
          provide: FreeworksService,
          useValue: {
            obtenerClientes: () => of([]),
            obtenerProyectos: () => of([]),
            obtenerAtrasados: () => of([]),
            obtenerResumen: () => of({
              total: 0,
              pendientes: 0,
              en_progreso: 0,
              finalizados: 0,
              atrasados: 0,
              progreso_promedio: 0
            })
          }
        }
      ]
    }).compileComponents();
  });

  it('debe crear la aplicacion FreeWorks', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe mostrar la marca FreeWorks', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('FreeWorks');
  });

  it('debe cargar el resumen de proyectos', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance.resumen().total).toBe(0);
  });
});
