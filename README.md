# Rick & Morty Species Tracker

Aplicación Angular desarrollada con Signals para consumir la API de Rick and Morty y mostrar los personajes agrupados por especie.

## Características

- **Angular Signals**: Gestión reactiva del estado
- **Cache**: Evita llamadas duplicadas a la API
- **Proxy CORS**: Configuración para evitar problemas de CORS en desarrollo
- **Interceptor**: Manejo de errores HTTP
- **Guard**: Protege las rutas verificando que los datos estén cargados

## Estructura del Proyecto

```
src/app/
├── services/
│   └── rick-morty.service.ts    # Servicio principal con Signals
├── core/
│   ├── guards/
│   │   └── characters.guard.ts  # Protección de rutas
│   ├── interceptors/
│   │   └── status.interceptor.ts # Manejo de errores HTTP
│   └── components/
│       └── loading/             # Componente de loading
├── features/home/
│   ├── home.component.ts        # Componente padre
│   └── components/
│       ├── species-list/        # Lista por especie
│       └── summary/             # Resumen (total/vivos/muertos)
└── utils/components/
    ├── header/                  # Header de la app
    ├── footer/                 # Footer de la app
    ├── card/                  # Card de personaje
    └── card-detail/             # Modal de detalle del personaje
```

## Instalación

```bash
npm install
```

## Ejecución

```bash
ng serve
```

La aplicación estará disponible en `http://localhost:4200`

## API

La aplicación consume: `https://rickandmortyapi.com/api/character`

## Diseño

El sistema de diseño sigue las pautas de `stitch_rick_morty_species_tracker`:
- Colores oscuros con acentos en verde neón
- Tipografía: Space Grotesk (headings) + Inter (body)
- Glassmorphism con bordes translúcidos

---

## Angular Signals

### Concepto

Los Signals son una nueva forma de gestionar estado reactivo en Angular. Un Signal es un valor que puede notificará los componentes cuando cambia.

### Tipos de Signals usados

#### 1. Signal básico (`signal`)

Se usa para valores que cambian con el tiempo:

```typescript
// Signal privado para personajes
private _characters = signal<Character[]>([]);

// Signal público de solo lectura
readonly characters = this._characters.asReadonly();
```

#### 2. Signal computed (`computed`)

Se usa para valores derivados que se calculan automáticamente cuando cambia el valor del que dependen:

```typescript
// Se actualiza automáticamente cuando _characters cambia
readonly groupedBySpecies = computed<GroupedSpecies[]>(() => {
  const chars = this._characters();
  // Agrupar por especie...
});

// Se actualiza automáticamente cuando _characters cambia
readonly summary = computed(() => {
  const chars = this._characters();
  return {
    total: chars.length,
    alive: chars.filter(c => c.status === 'Alive').length,
    dead: chars.filter(c => c.status === 'Dead').length
  };
});
```

#### 3. Señales en componentes

Los componentes leen signals del servicio inyectado:

```typescript
// En species-list.component.ts
groupedSpecies = inject(RickMortyService).groupedBySpecies;
```

En el template se usan como funciones para obtener el valor actual:

```html
@for (group of groupedSpecies(); track group.species) {
  ...
}
```

### Flujo de datos con Signals

```
┌─────────────────┐
│  API RickMorty   │
└────────┬────────┘
         │ HTTP
         ▼
┌─────────────────┐
│ fetchCharacters │
│   (método)      │
└────────┬────────┘
         │ set()
         ▼
┌─────────────────┐
│ _characters     │  ◄── signal privado
│  (signal)       │
└────────┬────────┘
         │ computed
         ▼
┌─────────────────┐     ┌─────────────────┐
│ groupedBySpecies │     │    summary      │
│  (computed)    │     │  (computed)    │
└────────┬────────┘     └────────┬────────┘
         │                    │
         ▼                    ▼
┌─────────────────┐     ┌─────────────────┐
│  SpeciesList    │     │    Summary     │
│  Component     │     │  Component    │
└─────────────────┘     └─────────────────┘
```

---

## Persistencia de Datos (Cache)

### Cómo funciona el cache

El servicio usa un `Map` para almacenar las respuestas de la API por página:

```typescript
// Mapa de cache: clave -> respuesta
private cache: Map<string, CharactersResponse> = new Map();

// En fetchCharacters
const cacheKey = `page-${page}`;

if (this.cache.has(cacheKey)) {
  // Ya existe, usar datos cacheados
  const cached = this.cache.get(cacheKey)!;
  this._characters.update(current => {
    // Evitar duplicados
    const ids = new Set(current.map(c => c.id));
    const newChars = cached.results.filter(c => !ids.has(c.id));
    return [...current, ...newChars];
  });
  return;
}

// No existe, llamar API
this.http.get<CharactersResponse>(API_URL, { params })
  .pipe(tap(response => {
    // Guardar en cache
    this.cache.set(cacheKey, response);
    // Actualizar signal
    this._characters.update(current => [...current, ...response.results]);
  }))
  .subscribe();
```

### Beneficios del cache

1. **Evita llamadas duplicadas**: Si ya se obtuvo la página 1, no vuelve a llamar
2. **Persistencia en memoria**: Los datos viven mientras la app está abierta
3. **Combinación intelligent**: Une datos existentes con nuevos sin duplicar

### Páginas configuradas

Por defecto se cargan 2 páginas (líneas 192-193 en `rick-morty.service.ts`):

```typescript
fetchAllCharacters(): void {
  this._characters.set([]);
  this.cache.clear();
  this.fetchCharacters(1);  // Página 1
}
```

---

## Componentes Principales

### RickMortyService

| Método/Signal | Descripción |
|---------------|-------------|
| `fetchCharacters(page)` | Obtiene personajes de una página específica |
| `fetchAllCharacters()` | Obtiene las primeras 2 páginas |
| `selectCharacter(character)` | Selecciona personaje para ver detalles |
| `clearSelectedCharacter()` | Limpia selección |
| `characters` | Signal con todos los personajes |
| `groupedBySpecies` | Signal computed agrupado por especie |
| `summary` | Signal computed con total/vivos/muertos |
| `selectedCharacter` | Signal con personaje seleccionado |

### Interceptors

- `statusInterceptor`: Maneja errores HTTP según código de estado

### Guards

- `charactersGuard`: Protege rutas verificando datos cargados