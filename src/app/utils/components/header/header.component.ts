import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Componente de header con el título de la aplicación
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {}