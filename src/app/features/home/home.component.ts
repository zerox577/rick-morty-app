import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RickMortyService } from '../../services/rick-morty.service';
import { HeaderComponent } from '../../utils/components/header/header.component';
import { FooterComponent } from '../../utils/components/footer/footer.component';
import { LoadingComponent } from '../../core/components/loading/loading.component';
import { SpeciesListComponent } from './components/species-list/species-list.component';
import { SummaryComponent } from './components/summary/summary.component';

/**
 * Componente principal de la vista home
 * Encarga de cargar los personajes al inicializarse
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    FooterComponent,
    LoadingComponent,
    SpeciesListComponent,
    SummaryComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  private rickMortyService: RickMortyService = inject(RickMortyService);

  /**
   * Ciclo de vida: se ejecuta al inicializar el componente
   * Carga todos los personajes
   */
  ngOnInit(): void {
    this.rickMortyService.fetchAllCharacters();
  }
}