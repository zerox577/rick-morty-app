import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Character } from '../../../services/rick-morty.service';

/**
 * Componente modal que muestra los detalles de un personaje
 * Muestra: episode (cantidad), location, origin y gender (vienen en la primera llamada API)
 */
@Component({
  selector: 'app-card-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './card-detail.component.html',
  styleUrl: './card-detail.component.css'
})
export class CardDetailComponent {
  @Input() character!: () => Character | null;
  @Output() close = new EventEmitter<void>();

  /**
   * Retorna la clase CSS según el estado del personaje
   * @param status - Estado del personaje
   * @returns string con la clase CSS correspondiente
   */
  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'alive': return 'status-alive';
      case 'dead': return 'status-dead';
      default: return 'status-unknown';
    }
  }

  /**
   * Cierra el modal al hacer click en el overlay
   * @param event - Evento del click
   */
  onClose(event: MouseEvent): void {
    this.close.emit();
  }

  /**
   * Cierra el modal al hacer click en el botón de cerrar
   */
  onCloseModal(): void {
    this.close.emit();
  }
}