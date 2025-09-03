# Sistema de Gestión de Biblioteca 📚

Una aplicación web moderna y completa para la gestión integral de bibliotecas, desarrollada con React, TypeScript y Tailwind CSS.

## 🌟 Características Principales

- **Dashboard Interactivo**: Vista general con estadísticas en tiempo real
- **Gestión de Libros**: CRUD completo con búsqueda y filtros avanzados
- **Gestión de Usuarios**: Administración de usuarios con estados activos/inactivos
- **Sistema de Préstamos**: Control completo del ciclo de préstamos y devoluciones
- **Estadísticas Avanzadas**: Métricas detalladas y análisis de uso
- **Interfaz Responsive**: Diseño adaptable para desktop y móvil
- **Validación de Datos**: Validación robusta con Zod
- **Gestión de Estado**: React Query para cache y sincronización

## 🚀 Tecnologías Utilizadas

### Frontend
- **React 19** - Framework principal
- **TypeScript** - Tipado estático
- **Tailwind CSS 4** - Estilos utilitarios
- **React Router DOM** - Enrutamiento
- **React Query (TanStack Query)** - Gestión de estado servidor
- **Zod** - Validación de esquemas
- **Lucide React** - Iconografía
- **Axios** - Cliente HTTP

### Herramientas de Desarrollo
- **Vite** - Bundler y servidor de desarrollo
- **ESLint** - Linting de código
- **TypeScript ESLint** - Reglas específicas para TS

## 📋 Requisitos Previos

- Node.js (versión 18 o superior)
- npm o yarn
- API backend configurada

## 🛠️ Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone [url-del-repositorio]
cd biblioteca-front
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno
Crea un archivo `.env` en la raíz del proyecto:
```env
VITE_API_URL=http://localhost:8000/api
```

### 4. Ejecutar en modo desarrollo
```bash
npm run dev
```

### 5. Construir para producción
```bash
npm run build
```

## 🏗️ Estructura del Proyecto

```
src/
├── components/
│   ├── Dashboard.tsx          # Dashboard principal
│   ├── Navbar.tsx             # Barra de navegación
│   ├── Libros/
│   │   ├── LibrosList.tsx     # Lista de libros
│   │   └── LibroForm.tsx      # Formulario de libros
│   ├── Usuarios/
│   │   ├── UsuariosList.tsx   # Lista de usuarios
│   │   └── UsuarioForm.tsx    # Formulario de usuarios
│   ├── Prestamos/
│   │   ├── PrestamosList.tsx  # Lista de préstamos
│   │   └── PrestamoForm.tsx   # Formulario de préstamos
│   └── Estadisticas/
│       └── Estadisticas.tsx   # Panel de estadísticas
├── service/
│   └── api.ts                 # Servicios API
├── config/
│   └── axios.ts               # Configuración HTTP
├── types.ts                   # Definiciones de tipos
└── Router.tsx                 # Configuración de rutas
```

## 🔧 Funcionalidades Detalladas

### Dashboard
- Resumen estadístico en tiempo real
- Tarjetas informativas con métricas clave
- Acciones rápidas para crear registros
- Enlaces útiles a secciones principales

### Gestión de Libros
- **Crear/Editar**: Formulario completo con validaciones
- **Listar**: Vista tabular con búsqueda y filtros
- **Eliminar**: Confirmación antes de eliminación
- **Filtros**: Por género, disponibilidad, búsqueda por texto
- **Campos**: Título, autor, género, descripción, ISBN, cantidades

### Gestión de Usuarios
- **CRUD completo** con validaciones
- **Estados**: Activo/Inactivo
- **Campos**: Nombre, email, teléfono, dirección
- **Contador**: Préstamos activos por usuario
- **Filtros**: Por estado y búsqueda de texto

### Sistema de Préstamos
- **Crear préstamos** con selección de usuario y libro
- **Gestión de estados**: Activo, devuelto, vencido
- **Devoluciones**: Con observaciones opcionales
- **Alertas**: Indicadores visuales para préstamos vencidos
- **Cálculo automático**: Días de retraso
- **Restricciones**: No eliminar préstamos activos

### Estadísticas y Reportes
- **Métricas generales**: Libros, usuarios, préstamos
- **Top rankings**: Libros más prestados, usuarios más activos
- **Análisis temporal**: Préstamos por mes
- **Géneros populares**: Estadísticas por categoría
- **KPIs**: Tasas de uso, vencimiento, eficiencia

## 🎨 Características de UI/UX

### Diseño
- **Sistema de colores**: Paleta consistente con Tailwind
- **Iconografía**: Lucide React para iconos vectoriales
- **Responsive**: Adaptable a todas las pantallas
- **Estados de carga**: Spinners y estados de loading
- **Feedback visual**: Alertas y confirmaciones

### Navegación
- **Navbar**: Navegación principal con estados activos
- **Breadcrumbs**: Rutas claras y navegación intuitiva
- **Enlaces contextuales**: Acciones rápidas desde cualquier vista

### Formularios
- **Validación en tiempo real**: Feedback inmediato
- **Estados de error**: Mensajes claros y específicos
- **Campos opcionales**: Claramente identificados
- **Autocompletado**: Para mejorar la experiencia

## 🔄 Gestión de Estado

### React Query
- **Cache inteligente**: Datos sincronizados automáticamente
- **Invalidación**: Actualización tras mutaciones
- **Estados de loading**: Manejo consistente de estados
- **Error handling**: Gestión robusta de errores
- **Refetch**: Actualización automática cada 30 segundos (Dashboard)

### Validación con Zod
- **Esquemas tipados**: Validación y tipos en una sola definición
- **Validación client-side**: Feedback inmediato
- **Integración con TypeScript**: Tipado automático
- **Mensajes personalizados**: Errores legibles para usuarios

## 🌐 API Integration

### Endpoints Utilizados
```typescript
// Libros
GET    /libros              # Obtener todos
GET    /libros/:id          # Obtener por ID
POST   /libros              # Crear
PUT    /libros/:id          # Actualizar
DELETE /libros/:id          # Eliminar

// Usuarios
GET    /usuarios            # Obtener todos
GET    /usuarios/:id        # Obtener por ID
POST   /usuarios            # Crear
PUT    /usuarios/:id        # Actualizar
DELETE /usuarios/:id        # Eliminar

// Préstamos
GET    /prestamos           # Obtener todos
GET    /prestamos/:id       # Obtener por ID
POST   /prestamos           # Crear
PUT    /prestamos/:id       # Actualizar
PUT    /prestamos/:id/devolver # Devolver
DELETE /prestamos/:id       # Eliminar

// Estadísticas
GET    /estadisticas/resumen
GET    /estadisticas/libros-mas-prestados
GET    /estadisticas/usuarios-mas-activos
GET    /estadisticas/prestamos-por-mes
GET    /estadisticas/generos-populares
```

### Manejo de Errores
- **Interceptores de Axios**: Logging automático de errores
- **Estados de error**: Manejo en componentes
- **Fallbacks**: Vistas de error amigables
- **Retry logic**: Reintento automático en React Query

## 🧪 Patrones de Desarrollo

### Composición de Componentes
- **Componentes reutilizables**: Formularios y listas modulares
- **Props tipadas**: TypeScript en todos los componentes
- **Hooks personalizados**: Lógica reutilizable
- **Separation of concerns**: Lógica separada de presentación

### Convenciones de Código
- **Naming**: PascalCase para componentes, camelCase para funciones
- **Imports**: Organizados por origen (externos, internos, relativos)
- **TypeScript**: Tipado estricto en toda la aplicación
- **ESLint**: Reglas consistentes de estilo

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 768px - Navegación colapsada, cards apiladas
- **Tablet**: 768px - 1024px - Layout híbrido
- **Desktop**: > 1024px - Layout completo con sidebar

### Adaptaciones Móviles
- **Navegación**: Menú hamburguesa
- **Tablas**: Scroll horizontal y cards colapsables
- **Formularios**: Campos apilados verticalmente
- **Acciones**: Botones más grandes para touch

## 🔐 Consideraciones de Seguridad

### Cliente
- **Validación dual**: Cliente y servidor
- **Sanitización**: Prevención de XSS
- **Estados de loading**: Prevención de doble submit
- **Confirmaciones**: Para acciones destructivas

## 🚀 Optimizaciones

### Performance
- **React Query**: Cache y deduplicación de requests
- **Lazy loading**: Componentes cargados bajo demanda
- **Vite**: Build optimizado y hot reload rápido
- **Tree shaking**: Eliminación de código no usado

### UX
- **Estados de loading**: Feedback visual constante
- **Optimistic updates**: Actualizaciones inmediatas en UI
- **Error boundaries**: Recuperación elegante de errores
- **Accessibility**: Navegación por teclado y screen readers

## 📝 Scripts Disponibles

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build de producción
npm run preview  # Preview del build
npm run lint     # Verificar código con ESLint
```


## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE.md](LICENSE.md) para detalles.

---
