import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-estadistica',
  standalone: true,
  template: `
    <article class="tarjeta">
      <span>{{ titulo }}</span>
      <strong [style.color]="color">{{ valor }}</strong>
    </article>
  `,
  styles: [`
    .tarjeta {
      background: white;
      padding: 22px;
      border-radius: 14px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 3px 10px #00000008;
    }
    span {
      color: #64748b;
      font-size: 14px;
    }
    strong {
      display: block;
      font-size: 32px;
      margin-top: 12px;
    }
  `]
})
export class EstadisticaComponent {
  @Input() titulo = '';
  @Input() valor: number | string = 0;
  @Input() color = '#2563eb';
}
