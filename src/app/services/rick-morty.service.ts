import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { tap, catchError, of } from 'rxjs';

/**
 * Interfaz que representa un personaje de Rick and Morty
 * Incluye episode, location y origin que vienen en la primera llamada API
 */
export interface Character {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: string;
  image: string;
  url: string;
  created: string;
  location: CharacterLocation;
  origin: CharacterOrigin;
  episode: string[];
}

/**
 * Interfaz de ubicación del personaje
 */
export interface CharacterLocation {
  name: string;
  url: string;
}

/**
 * Interfaz de origen del personaje
 */
export interface CharacterOrigin {
  name: string;
  url: string;
}

/**
 * Interfaz de respuesta paginada de la API
 */
export interface CharactersResponse {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Character[];
}

/**
 * Interfaz para representar un grupo de personajes por especie
 */
export interface GroupedSpecies {
  species: string;
  characters: Character[];
}

/**
 * Interfaz para el resumen de estado de personajes
 */
export interface Summary {
  total: number;
  alive: number;
  dead: number;
}

/**
 * Servicio principal para consumir la API de Rick and Morty
 * Utiliza Angular Signals para gestión reactiva del estado
 * La API ya devuelve episode, location y origin en la primera llamada
 */
@Injectable({
  providedIn: 'root'
})
export class RickMortyService {
  private http: HttpClient = inject(HttpClient);
  private readonly API_URL: string = '/api/character';

  /** Mapa de cache para almacenar respuestas por página */
  private cache: Map<string, CharactersResponse> = new Map<string, CharactersResponse>();

  /** Signal privado para almacenar los personajes */
  private _characters = signal<Character[]>([]);
  
  /** Signal privado para el estado de carga */
  private _loading = signal<boolean>(false);
  
  /** Signal privado para errores */
  private _error = signal<string | null>(null);

  /** Signal privado para el personaje seleccionado */
  private _selectedCharacter = signal<Character | null>(null);

  /** Signal público de solo lectura para personajes */
  readonly characters = this._characters.asReadonly();
  
  /** Signal público de solo lectura para estado de carga */
  readonly loading = this._loading.asReadonly();
  
  /** Signal público de solo lectura para errores */
  readonly error = this._error.asReadonly();

  /** Signal público de solo lectura para el personaje seleccionado */
  readonly selectedCharacter = this._selectedCharacter.asReadonly();

  /**
   * Computed signal que agrupa los personajes por especie
   * Se actualiza automáticamente cuando _characters cambia
   */
  readonly groupedBySpecies = computed<GroupedSpecies[]>(() => {
    const chars: Character[] = this._characters();
    const groups: Map<string, Character[]> = new Map<string, Character[]>();
    
    chars.forEach((char: Character) => {
      const species: string = char.species || 'Unknown';
      const existing: Character[] = groups.get(species) || [];
      groups.set(species, [...existing, char]);
    });

    return Array.from(groups.entries())
      .map(([species, characters]): GroupedSpecies => ({ species, characters }))
      .sort((a: GroupedSpecies, b: GroupedSpecies): number => a.species.localeCompare(b.species));
  });

  /**
   * Computed signal que calcula el resumen de estado
   * Se actualiza automáticamente cuando _characters cambia
   */
  readonly summary = computed((): Summary => {
    const chars: Character[] = this._characters();
    const total: number = chars.length;
    const alive: number = chars.filter((c: Character) => c.status === 'Alive').length;
    const dead: number = chars.filter((c: Character) => c.status === 'Dead').length;
    
    return { total, alive, dead };
  });

  /**
   * Obtiene personajes de una página específica
   * Usa cache para evitar llamadas duplicadas
   * @param page - Número de página a obtener (default: 1)
   */
  fetchCharacters(page: number = 1): void {
    const cacheKey: string = `page-${page}`;
    
    if (this.cache.has(cacheKey)) {
      const cached: CharactersResponse = this.cache.get(cacheKey)!;
      this._characters.update((current: Character[]): Character[] => {
        const ids: Set<number> = new Set(current.map((c: Character) => c.id));
        const newChars: Character[] = cached.results.filter((c: Character) => !ids.has(c.id));
        return [...current, ...newChars] as Character[];
      });
      return;
    }

    if (this._loading()) return;

    this._loading.set(true);
    this._error.set(null);

    const params: HttpParams = new HttpParams()
      .set('page', page.toString());

    this.http.get<CharactersResponse>(this.API_URL, { params }).pipe(
      tap((response: CharactersResponse) => {
        this.cache.set(cacheKey, response);
        this._characters.update((current: Character[]): Character[] => {
          const ids: Set<number> = new Set(current.map((c: Character) => c.id));
          const newChars: Character[] = response.results.filter((c: Character) => !ids.has(c.id));
          return [...current, ...newChars] as Character[];
        });
        this._loading.set(false);
      }),
      catchError((err: Error) => {
        this._error.set('Error al cargar personajes');
        this._loading.set(false);
        return of(null);
      })
    ).subscribe();
  }

  /**
   * Obtiene todos los personajes de las primeras 2 páginas
   * Limpia el estado actual antes de obtener nuevos datos
   */
  fetchAllCharacters(): void {
    this._characters.set([]);
    this.cache.clear();
    this.fetchCharacters(1);
  }

  /**
   * Selecciona un personaje para ver sus detalles
   * No hace falta llamar la API, ya tenemos episode, location y origin
   * @param character - Personaje a seleccionar
   */
  selectCharacter(character: Character): void {
    this._selectedCharacter.set(character);
  }

  /**
   * Limpia la selección del personaje
   */
  clearSelectedCharacter(): void {
    this._selectedCharacter.set(null);
  }
}