import { z } from "zod";

// Esquemas base
export const libroSchema = z.object({
  id: z.number(),
  titulo: z.string(),
  autor: z.string(),
  genero: z.string(),
  descripcion: z.string().nullable(),
  isbn: z.string().nullable(),
  cantidad_total: z.number(),
  cantidad_disponible: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const usuarioSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  email: z.string().email(),
  telefono: z.string().nullable(),
  direccion: z.string().nullable(),
  activo: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
  prestamos_activos_count: z.number().optional(),
});

export const prestamoSchema = z.object({
  id: z.number(),
  usuario_id: z.number(),
  libro_id: z.number(),
  fecha_prestamo: z.string(), // date format
  fecha_devolucion_esperada: z.string(),
  fecha_devolucion_real: z.string().nullable(),
  estado: z.enum(['activo', 'devuelto', 'vencido']),
  observaciones: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  usuario: usuarioSchema.optional(),
  libro: libroSchema.optional(),
});

export const resumenEstadisticasSchema = z.object({
  total_libros: z.number(),
  total_usuarios: z.number(),
  prestamos_activos: z.number(),
  prestamos_vencidos: z.number(),
  libros_disponibles: z.number(),
  usuarios_activos: z.number(),
});

export const libroMasPrestadoSchema = z.object({
  libro_id: z.number(),
  titulo: z.string(),
  autor: z.string(),
  total_prestamos: z.number(),
});

export const usuarioMasActivoSchema = z.object({
  usuario_id: z.number(),
  nombre: z.string(),
  total_prestamos: z.number(),
});

export const prestamoPorMesSchema = z.object({
  mes: z.string(),
  total: z.number(),
});

export const generoPopularSchema = z.object({
  genero: z.string(),
  total_prestamos: z.number(),
});

export const prestamosResponseSchema = z.array(prestamoSchema);

export const crearLibroSchema = libroSchema.omit({ 
  id: true, 
  created_at: true, 
  updated_at: true 
});

export const actualizarLibroSchema = crearLibroSchema.partial();

export const crearUsuarioSchema = usuarioSchema.omit({ 
  id: true, 
  created_at: true, 
  updated_at: true,
  prestamos_activos_count: true
});

export const actualizarUsuarioSchema = crearUsuarioSchema.partial();

export const crearPrestamoSchema = z.object({
  usuario_id: z.number(),
  libro_id: z.number(),
  fecha_prestamo: z.string(),
  dias_prestamo: z.number().min(1).max(60),
  observaciones: z.string().optional(),
});


export type Libro = z.infer<typeof libroSchema>;
export type Usuario = z.infer<typeof usuarioSchema>;
export type Prestamo = z.infer<typeof prestamoSchema>;
export type ResumenEstadisticas = z.infer<typeof resumenEstadisticasSchema>;
export type LibroMasPrestado = z.infer<typeof libroMasPrestadoSchema>;
export type UsuarioMasActivo = z.infer<typeof usuarioMasActivoSchema>;
export type PrestamoPorMes = z.infer<typeof prestamoPorMesSchema>;
export type GeneroPopular = z.infer<typeof generoPopularSchema>;

export type PrestamosResponse = z.infer<typeof prestamosResponseSchema>;

export type CrearLibro = z.infer<typeof crearLibroSchema>;
export type ActualizarLibro = z.infer<typeof actualizarLibroSchema>;
export type CrearUsuario = z.infer<typeof crearUsuarioSchema>;
export type ActualizarUsuario = z.infer<typeof actualizarUsuarioSchema>;
export type CrearPrestamo = z.infer<typeof crearPrestamoSchema>;