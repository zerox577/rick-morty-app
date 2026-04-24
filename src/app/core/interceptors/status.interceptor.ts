import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/**
 * Interceptor HTTP que valida el estado de las peticiones
 * Maneja errores según el código de estado HTTP
 */
export const statusInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage: string = 'Error en la petición';

      if (error.status === 0) {
        errorMessage = 'Error de conexión. Verifica tu red.';
      } else if (error.status >= 500) {
        errorMessage = 'Error del servidor. Intenta más tarde.';
      } else if (error.status >= 400) {
        errorMessage = 'Error en la solicitud.';
      }

      console.error(`[${error.status}] ${errorMessage}`, error);
      return throwError(() => new Error(errorMessage));
    })
  );
};