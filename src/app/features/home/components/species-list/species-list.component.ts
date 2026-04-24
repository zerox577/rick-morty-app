import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RickMortyService, Character } from '../../../../services/rick-morty.service';
import { CardComponent } from '../../../../utils/components/card/card.component';
import { CardDetailComponent } from '../../../../utils/components/card-detail/card-detail.component';

/**
 * Componente que muestra la lista de personajes agrupados por especie
 */
@Component({
  selector: 'app-species-list',
  standalone: true,
  imports: [CommonModule, CardComponent, CardDetailComponent],
  templateUrl: './species-list.component.html',
  styleUrl: './species-list.component.css'
})
export class SpeciesListComponent {
  private rickMortyService: RickMortyService = inject(RickMortyService);
  
  /** Signal computed con los personajes agrupados por specie */
  groupedSpecies = this.rickMortyService.groupedBySpecies;
  
  /** Signal con el personaje seleccionado */
  selectedCharacter = this.rickMortyService.selectedCharacter;

  /**
   * Maneja el click en una card de personaje
   * @param character - Personaje seleccionado
   */
  onCardClick(character: Character): void {
    this.rickMortyService.selectCharacter(character);
  }

  /**
   * Cierra el modal de detalles
   */
  onCloseDetail(): void {
    this.rickMortyService.clearSelectedCharacter();
  }
}