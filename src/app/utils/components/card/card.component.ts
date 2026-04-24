import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Character } from '../../../services/rick-morty.service';

/**
 * Componente de card para mostrar un personaje
 * Muestra la imagen, nombre y estado del personaje
 */
@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './card.component.html',
  styleUrl: './card.component.css'
})
export class CardComponent {
  @Input({ required: true }) character!: Character;
  @Output() cardClick = new EventEmitter<Character>();

  /**
   * Retorna la clase CSS según el estado del personaje
   * @returns string con la clase CSS corresponding al estado
   */
  getStatusClass(): string {
    switch (this.character.status.toLowerCase()) {
      case 'alive': return 'status-alive';
      case 'dead': return 'status-dead';
      default: return 'status-unknown';
    }
  }

  /**
   * Emite evento cuando se hace click en la card
   */
  onClick(): void {
    this.cardClick.emit(this.character);
  }
}