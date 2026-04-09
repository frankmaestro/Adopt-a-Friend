# Documentacion completa del proyecto Adopt a Friend

## 1) Resumen general

Este proyecto contiene dos enfoques de la misma idea:

1. **Version simple para presentacion estudiantil** (modular por vistas):
   - HTML separado por paginas
   - CSS separado por vista
   - JS separado por modulo funcional
   - Persistencia con `localStorage`

2. **Version bundle completa** (app grande original), separada en:
   - `html/bundle.html` (HTML de la app completa)
   - `bundle/adopt-a-friend-bundle.css` (estilos)
   - `bundle/adopt-a-friend-bundle.js` (logica)

Adicionalmente, se crearon **vistas individuales del bundle** en `html/bundle-vistas/` para mostrar cada pantalla por separado en una exposicion.

---

## 2) Estructura actual de carpetas

```
Adopt a Friend/
├─ bundle/
│  ├─ adopt-a-friend-bundle.css
│  └─ adopt-a-friend-bundle.js
├─ css/
│  ├─ base.css
│  ├─ view-adoption.css
│  ├─ view-pets.css
│  └─ view-requests.css
├─ html/
│  ├─ index.html
│  ├─ mascotas.html
│  ├─ adopcion.html
│  ├─ solicitudes.html
│  ├─ bundle.html
│  └─ bundle-vistas/
│     ├─ login.html
│     ├─ register.html
│     ├─ catalogo.html
│     ├─ adopcion.html
│     ├─ solicitudes.html
│     ├─ ia.html
│     └─ tablero.html
├─ js/
│  ├─ storage.js
│  ├─ pets-view.js
│  ├─ adoption-view.js
│  ├─ requests-view.js
│  ├─ pets-page.js
│  ├─ adoption-page.js
│  ├─ requests-page.js
│  └─ bundle-auth.js
└─ DOCUMENTACION_PROYECTO.md
```

---

## 3) Flujo funcional (version simple)

### 3.1 Flujo principal

1. El usuario entra a `html/index.html`.
2. Navega a una vista:
   - `html/mascotas.html` para filtrar mascotas.
   - `html/adopcion.html` para enviar solicitud.
   - `html/solicitudes.html` para ver y limpiar solicitudes.
3. En `mascotas.html`, cada tarjeta tiene boton **"Adoptar mascota"**:
   - Redirige a `adopcion.html?pet=<nombre>`.
   - El formulario se abre con la mascota preseleccionada.
4. Al enviar solicitud en adopcion:
   - Se arma objeto `{ student, pet, reason }`.
   - Se guarda en `localStorage` con clave `student_requests`.
5. En solicitudes:
   - Se leen datos de `localStorage`.
   - Se renderiza lista.
   - Boton "Limpiar solicitudes" borra la clave.

### 3.2 Persistencia

- Clave usada para version simple: `student_requests`.
- Tipo de dato: arreglo JSON.
- Ejemplo:

```json
[
  {
    "student": "Laura Perez",
    "pet": "Toby",
    "reason": "Tengo espacio y tiempo para cuidarlo"
  }
]
```

---

## 4) Modulos JS (version simple) en detalle maximo

## `js/storage.js`

### Responsabilidad
Centralizar operaciones de almacenamiento de solicitudes para no repetir logica en las vistas.

### API publica (global)
Expone `window.StorageService` con:

- `getRequests()`
  - Lee `student_requests` desde `localStorage`.
  - Si hay error de parseo JSON, retorna `[]`.

- `saveRequests(requests)`
  - Convierte a JSON y guarda en `localStorage`.

- `clearRequests()`
  - Elimina la clave `student_requests`.

### Detalles tecnicos
- Usa un IIFE para encapsular variables privadas.
- Maneja errores de lectura de forma defensiva (`try/catch`).

---

## `js/pets-view.js`

### Responsabilidad
Gestionar la vista de mascotas y filtros por tipo.

### Datos
- `PETS`: arreglo fijo de mascotas.
- `activeFilter`: estado local del filtro activo (`Todos`, `Perro`, `Gato`, `Otro`).

### Funciones internas
- `renderPets()`
  - Busca `#pets-grid`.
  - Filtra mascotas segun `activeFilter`.
  - Inserta tarjetas HTML en el grid.

- `setupFilters()`
  - Asigna listeners a `.filter-btn`.
  - Cambia clase visual `active`.
  - Actualiza `activeFilter`.
  - Re-renderiza mascotas.

### API publica
- `window.PetsView.init()`
  - Inicializa filtros y primer render.

- `window.PetsView.getPets()`
  - Retorna copia (`slice`) del arreglo para uso externo (formulario adopcion).

---

## `js/adoption-view.js`

### Responsabilidad
Manejar el formulario de adopcion y delegar guardado a otro modulo.

### Funciones internas
- `fillPetSelect(pets)`
  - Llena `<select id="pet-select">` con opciones derivadas de mascotas.

- `setupForm(onSubmit)`
  - Escucha submit de `#adoption-form`.
  - Previene recarga (`event.preventDefault()`).
  - Lee y valida:
    - `#student-name`
    - `#pet-select`
    - `#reason`
  - Llama `onSubmit({ student, pet, reason })`.
  - Resetea formulario.
  - Muestra `alert` de exito.

### API publica
- `window.AdoptionView.init(config)`
  - Requiere:
    - `config.pets`: arreglo de mascotas.
    - `config.onSubmit`: callback para persistir solicitud.

---

## `js/requests-view.js`

### Responsabilidad
Renderizar solicitudes y manejar limpieza global.

### Funciones internas
- `renderRequests()`
  - Busca `#request-list`.
  - Si el contenedor no existe, sale sin error.
  - Lee solicitudes con `StorageService.getRequests()`.
  - Si no hay solicitudes, renderiza mensaje vacio.
  - Si hay datos, renderiza lista `<li class="request-item">`.

- `addRequest(data)`
  - Lee arreglo actual.
  - Agrega nueva solicitud.
  - Guarda y re-renderiza.

- `setupClearButton()`
  - Busca `#clear-requests`.
  - Si no existe, sale sin error.
  - Al click:
    - confirma con `confirm`.
    - borra localStorage con `clearRequests()`.
    - re-renderiza.
    - muestra `alert`.

### API publica
- `window.RequestsView.init()`
- `window.RequestsView.addRequest(data)`
- `window.RequestsView.renderRequests()`

---

## Scripts de entrada por pagina

## `js/pets-page.js`
- En `DOMContentLoaded` ejecuta `window.PetsView.init()`.

## `js/adoption-page.js`
- En `DOMContentLoaded`:
  - obtiene mascotas via `window.PetsView.getPets()`.
  - inicializa `window.AdoptionView.init(...)`.
  - pasa callback que usa `window.RequestsView.addRequest(...)`.

## `js/requests-page.js`
- En `DOMContentLoaded` ejecuta `window.RequestsView.init()`.

---

## 5) Modulos CSS (version simple)

## `css/base.css`

### Rol
Estilos base reutilizables para todas las paginas.

### Incluye
- Variables de color (`:root`).
- Reset basico (`box-sizing`, margenes).
- Layout principal:
  - `.hero`
  - `.container`
  - `.card`
- Componentes de navegacion:
  - `.menu-grid`, `.menu-link`
  - `.top-nav`, `.top-nav a.active`
- Estilos base de formularios (`input`, `select`, `textarea`, `button`).

## `css/view-pets.css`
- Estilos de filtros y grid de mascotas:
  - `.filters`, `.filter-btn`
  - `.pets-grid`, `.pet-item`

## `css/view-adoption.css`
- Estilos del formulario de adopcion:
  - `.adoption-form`
  - boton submit y hover

## `css/view-requests.css`
- Estilos de lista de solicitudes y vacio:
  - `.request-list`, `.request-item`, `.empty`
- Estilos boton limpieza:
  - `.clear-btn`

---

## 6) HTML por vista (version simple)

## `html/index.html`

### Que es
Menu principal del proyecto.

### Que contiene
- Bloque de accesos a vistas simples.
- Bloque de accesos al bundle completo y bundle-vistas.

## `html/mascotas.html`

### Dependencias
- CSS: `../css/base.css`, `../css/view-pets.css`
- JS: `../js/pets-view.js`, `../js/pets-page.js`

### Objetivo
Visualizar y filtrar mascotas.

## `html/adopcion.html`

### Dependencias
- CSS: `../css/base.css`, `../css/view-adoption.css`
- JS:
  - `../js/storage.js`
  - `../js/pets-view.js`
  - `../js/requests-view.js`
  - `../js/adoption-view.js`
  - `../js/adoption-page.js`

### Objetivo
Registrar solicitud de adopcion y persistirla.

## `html/solicitudes.html`

### Dependencias
- CSS: `../css/base.css`, `../css/view-requests.css`
- JS:
  - `../js/storage.js`
  - `../js/requests-view.js`
  - `../js/requests-page.js`

### Objetivo
Listar solicitudes guardadas y permitir borrado total.

---

## 7) Bundle completo separado

## `html/bundle.html`

### Que es
La app completa (login, registro, catalogo, solicitudes, IA, tablero) con estructura HTML en un solo documento.

### Dependencias
- CSS: `../bundle/adopt-a-friend-bundle.css`
- JS: `../bundle/adopt-a-friend-bundle.js`

### Notas
- Mantiene la logica original de la app completa.
- Usa storage propio del bundle (usuarios/sesion/solicitudes/tareas con prefijo `aaf_`).

## `bundle/adopt-a-friend-bundle.css`
- Archivo extraido del `<style>` original.
- Contiene todo el estilo de la app completa.

## `bundle/adopt-a-friend-bundle.js`
- Archivo extraido del `<script>` original.
- Contiene toda la logica de negocio del bundle:
  - login/registro/logout
  - catalogo y filtro
  - formulario adopcion
  - solicitudes
  - tablero kanban
  - asistente IA con fallback

---

## 8) Vistas individuales del bundle (`html/bundle-vistas/`)

Estas paginas sirven para **demostracion visual por pantalla**.

## `html/bundle-vistas/login.html`
- Simula pantalla login del bundle.
- Incluye logica real de login mediante `../../js/bundle-auth.js`.

## `html/bundle-vistas/register.html`
- Simula pantalla registro del bundle.
- Incluye logica real de registro mediante `../../js/bundle-auth.js`.

## `html/bundle-vistas/catalogo.html`
- Vista estatica del catalogo (maquetacion visual).

## `html/bundle-vistas/adopcion.html`
- Vista estatica del formulario de adopcion.

## `html/bundle-vistas/solicitudes.html`
- Vista estatica de solicitudes (estado vacio de ejemplo).

## `html/bundle-vistas/ia.html`
- Vista estatica del chat IA (maquetacion).

## `html/bundle-vistas/tablero.html`
- Vista estatica del tablero kanban (maquetacion).

---

## 9) Modulo de autenticacion para bundle-vistas

## `js/bundle-auth.js`

### Objetivo
Dar funcionalidad real de **registro y login** en `bundle-vistas/login.html` y `bundle-vistas/register.html`.

### Claves usadas en localStorage
- `aaf_users`: mapa de usuarios por correo.
- `aaf_session`: sesion actual.

### Funciones internas
- `getUsers()` / `saveUsers(users)`
- `showError(elementId, message)`
- `clearError(elementId)`
- `setupToggleButtons()` (mostrar/ocultar password)
- `setupRegister()`
  - valida campos
  - minimo 6 caracteres
  - evita correo duplicado
  - guarda usuario con `btoa(password)`
  - guarda sesion
  - redirige a `../bundle.html`
- `setupLogin()`
  - valida campos
  - valida credenciales
  - guarda sesion
  - redirige a `../bundle.html`

### Limitaciones
- `btoa` es ofuscacion, no cifrado seguro.
- Es correcto para entorno academico/demo.

---

## 10) Integracion de archivos que estaban fuera de `html/`

Se hizo la integracion solicitada:

- Eliminados de raiz:
  - `Index.html`
  - `adopt-a-friend-bundle.html`

- Reemplazos dentro de `html/`:
  - `html/index.html` (inicio principal)
  - `html/bundle.html` (app bundle completa)

Con esto, todos los HTML de trabajo quedaron concentrados en la carpeta `html/`.

---

## 11) Pruebas realizadas

Se ejecutaron pruebas tecnicas sobre todos los modulos JS y referencias HTML:

1. **Sintaxis JS** (`node --check`) en:
   - `bundle/adopt-a-friend-bundle.js`
   - `js/storage.js`
   - `js/pets-view.js`
   - `js/adoption-view.js`
   - `js/requests-view.js`
   - `js/pets-page.js`
   - `js/adoption-page.js`
   - `js/requests-page.js`
   - `js/bundle-auth.js`

2. **Validacion de enlaces locales en HTML**
   - Se verifico que `src`/`href` locales apunten a rutas existentes.

3. **Smoke test runtime de modulos JS simples**
   - Simulacion de `window/document/localStorage`.
   - Verificacion de APIs globales y operaciones basicas de storage.

Resultado: **sin errores de sintaxis ni referencias rotas detectadas**.

---

## 12) Como ejecutar el proyecto

### Opcion A - Version simple (recomendada para exposicion)
1. Abrir `html/index.html`.
2. Navegar a:
   - `html/mascotas.html`
   - `html/adopcion.html`
   - `html/solicitudes.html`

### Opcion B - Bundle completo
1. Abrir `html/bundle.html`.

### Opcion C - Vistas del bundle por separado
1. Abrir `html/bundle-vistas/login.html` y `html/bundle-vistas/register.html` para auth.
2. Abrir cualquier otra vista de `html/bundle-vistas/` para mostrar maquetacion por modulo.

---

## 13) Mapa de dependencias rapido

- `mascotas.html` -> `pets-view.js` + `pets-page.js`
- `adopcion.html` -> `storage.js` + `pets-view.js` + `requests-view.js` + `adoption-view.js` + `adoption-page.js`
- `solicitudes.html` -> `storage.js` + `requests-view.js` + `requests-page.js`
- `bundle-vistas/login.html` -> `bundle-auth.js`
- `bundle-vistas/register.html` -> `bundle-auth.js`
- `bundle.html` -> `bundle/adopt-a-friend-bundle.js`

---

## 14) Consideraciones y alcance academico

- Proyecto orientado a aprendizaje de separacion por modulos/vistas.
- Persistencia local para demo rapida sin backend.
- Arquitectura sencilla, legible y facil de presentar.
- Seguridad de credenciales simplificada por contexto educativo.

---

## 15) Recomendaciones futuras (si se desea escalar)

1. Migrar a modulos ES (`import/export`) para evitar globals en `window`.
2. Incorporar backend real para usuarios y solicitudes.
3. Reemplazar `alert/confirm` por modales UI.
4. Agregar pruebas automatizadas con framework (Vitest/Jest + Playwright).
5. Estandarizar nombres y acentos en textos de UI (Adopcion vs Adopción).
