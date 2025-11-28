import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-boleta',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="migrar-boleta">
      <h2>Boleta</h2>
      <p>Aquí va la vista de Boleta. Puedes personalizar este componente según lo necesites.</p>
    </div>
  `,
  styles: [
    `
      .migrar-boleta { padding: 24px; }
      .migrar-boleta h2 { margin: 0 0 12px 0; }
    `
  ]
})
export class BoletaComponent {}
