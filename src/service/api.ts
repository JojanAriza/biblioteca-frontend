import api from "../config/axios";
import type {
  Libro,
  CrearLibro,
  ActualizarLibro,
  Usuario,
  CrearUsuario,
  ActualizarUsuario,
  Prestamo,
  CrearPrestamo,
  ResumenEstadisticas,
  LibroMasPrestado,
  UsuarioMasActivo,
  PrestamoPorMes,
  GeneroPopular,
} from "../types";

// Servicios para Libros
export const librosApi = {
  obtenerTodos: async (): Promise<Libro[]> => {
    const response = await api.get("/libros");
    return response.data;
  },
  obtenerPorId: async (id: number): Promise<Libro> => {
    const response = await api.get(`/libros/${id}`);
    return response.data;
  },
  crear: async (libro: CrearLibro): Promise<Libro> => {
    const response = await api.post("/libros", libro);
    return response.data;
  },
  actualizar: async (id: number, libro: ActualizarLibro): Promise<Libro> => {
    const response = await api.put(`/libros/${id}`, libro);
    return response.data;
  },
  eliminar: async (id: number): Promise<void> => {
    await api.delete(`/libros/${id}`);
  },
};

// Servicios para Usuarios
export const usuariosApi = {
  obtenerTodos: async (): Promise<Usuario[]> => {
    const response = await api.get("/usuarios");
    return response.data;
  },
  obtenerPorId: async (id: number): Promise<Usuario> => {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
  },
  crear: async (usuario: CrearUsuario): Promise<Usuario> => {
    const response = await api.post("/usuarios", usuario);
    return response.data;
  },
  actualizar: async (
    id: number,
    usuario: ActualizarUsuario
  ): Promise<Usuario> => {
    const response = await api.put(`/usuarios/${id}`, usuario);
    return response.data;
  },
  eliminar: async (id: number): Promise<void> => {
    await api.delete(`/usuarios/${id}`);
  },
};

// Servicios para Préstamos
export const prestamosApi = {
  obtenerTodos: async (): Promise<Prestamo[]> => {
    const response = await api.get("/prestamos");
    return response.data;
  },
  obtenerPorId: async (id: number): Promise<Prestamo> => {
    const response = await api.get(`/prestamos/${id}`);
    return response.data;
  },
  crear: async (prestamo: CrearPrestamo): Promise<Prestamo> => {
    const response = await api.post("/prestamos", prestamo);
    return response.data;
  },
  actualizar: async (
    id: number,
    prestamo: Partial<Prestamo>
  ): Promise<Prestamo> => {
    const response = await api.put(`/prestamos/${id}`, prestamo);
    return response.data;
  },
  devolver: async (
    id: number,
    observaciones?: string | null
  ): Promise<Prestamo> => {
    const response = await api.put(`/prestamos/${id}/devolver`, {
      observaciones,
    });
    return response.data;
  },
  eliminar: async (id: number): Promise<void> => {
    await api.delete(`/prestamos/${id}`);
  },
};

// Servicios para Estadísticas
export const estadisticasApi = {
  resumen: async (): Promise<ResumenEstadisticas> => {
    const response = await api.get("/estadisticas/resumen");
    return response.data;
  },
  librosMasPrestados: async (): Promise<LibroMasPrestado[]> => {
    const response = await api.get("/estadisticas/libros-mas-prestados");
    return response.data;
  },
  usuariosMasActivos: async (): Promise<UsuarioMasActivo[]> => {
    const response = await api.get("/estadisticas/usuarios-mas-activos");
    return response.data;
  },
  prestamosPorMes: async (): Promise<PrestamoPorMes[]> => {
    const response = await api.get("/estadisticas/prestamos-por-mes");
    return response.data;
  },
  generosPopulares: async (): Promise<GeneroPopular[]> => {
    const response = await api.get("/estadisticas/generos-populares");
    return response.data;
  },
};
