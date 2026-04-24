import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { RickMortyService } from '../../services/rick-morty.service';

/**
 * Guard que protege las rutas verificando que los personajes estén cargados
 * Si no hay personajes, solicita los datos antes de permitir el acceso
 */
export const charactersGuard: CanActivateFn = (): boolean => {
  const rickMortyService: RickMortyService = inject(RickMortyService);
  const router: Router = inject(Router);

  if (rickMortyService.characters().length > 0) {
    return true;
  }

  rickMortyService.fetchAllCharacters();
  
  const checkCharacters: ReturnType<typeof setInterval> = setInterval((): void => {
    if (rickMortyService.characters().length > 0) {
      clearInterval(checkCharacters);
      router.navigate(['/']);
    }
  }, 100);

  return true;
};