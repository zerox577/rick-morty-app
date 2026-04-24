import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RickMortyService } from '../../../services/rick-morty.service';

/**
 * Componente de loading que muestra un spinner mientras se cargan los datos
 * Utiliza el signal loading del servicio para determinar Visibility
 */
@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.css'
})
export class LoadingComponent {
  private rickMortyService: RickMortyService = inject(RickMortyService);
  
  /** Signal desolo lectura para el estado de carga */
  loading = this.rickMortyService.loading;
}