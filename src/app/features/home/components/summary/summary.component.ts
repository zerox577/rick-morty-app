import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RickMortyService } from '../../../../services/rick-morty.service';

/**
 * Componente que muestra el resumen de personajes
 * Muestra el total, vivos y muertos
 */
@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './summary.component.html',
  styleUrl: './summary.component.css'
})
export class SummaryComponent {
  private rickMortyService: RickMortyService = inject(RickMortyService);
  
  /** Signal computed con el resumen de personajes */
  summary = this.rickMortyService.summary;
}