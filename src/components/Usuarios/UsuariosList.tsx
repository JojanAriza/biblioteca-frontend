import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Search, User, Mail, Phone } from 'lucide-react';
import { usuariosApi } from '../../service/api';
import type { Usuario } from '../../types';

const UsuariosList = () => {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const queryClient = useQueryClient();

  const { 
    data: usuarios = [], 
    isLoading: loading, 
    error 
  } = useQuery({
    queryKey: ['usuarios'],
    queryFn: usuariosApi.obtenerTodos
  });

  const eliminarMutation = useMutation({
    mutationFn: (id: number) => usuariosApi.eliminar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usuarios'] });
    },
    onError: (err: unknown) => {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      const apiError = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      alert('Error al eliminar usuario: ' + (apiError || errorMessage));
    }
  });

  const eliminarUsuario = (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
      eliminarMutation.mutate(id);
    }
  };

  // Filtrar usuarios
  const usuariosFiltrados = usuarios.filter((usuario: Usuario) => {
    const matchBusqueda = usuario.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                         usuario.email.toLowerCase().includes(busqueda.toLowerCase());
    const matchEstado = filtroEstado === '' || 
                       (filtroEstado === 'activo' && usuario.activo) ||
                       (filtroEstado === 'inactivo' && !usuario.activo);
    return matchBusqueda && matchEstado;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        Error al cargar usuarios
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Gestión de Usuarios</h1>
        <Link
          to="/usuarios/nuevo"
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Nuevo Usuario</span>
        </Link>
      </div>

      {/* Filtros */}
      <div className="bg-white shadow rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Buscar por nombre o email..."
              className="form-input !pl-10 "
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <select
            className="form-input"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            <option value="">Todos los estados</option>
            <option value="activo">Activos</option>
            <option value="inactivo">Inactivos</option>
          </select>
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        {usuariosFiltrados.length === 0 ? (
          <div className="text-center py-12">
            <User className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No hay usuarios</h3>
            <p className="mt-1 text-sm text-gray-500">
              {usuarios.length === 0 ? 'Comienza agregando un nuevo usuario.' : 'No se encontraron usuarios con los filtros aplicados.'}
            </p>
            {usuarios.length === 0 && (
              <div className="mt-6">
                <Link
                  to="/usuarios/nuevo"
                  className="btn-primary inline-flex items-center space-x-2"
                >
                  <Plus className="h-5 w-5" />
                  <span>Nuevo Usuario</span>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {usuariosFiltrados.map((usuario: Usuario) => (
              <li key={usuario.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium text-gray-900">
                        {usuario.nombre}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          usuario.activo 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {usuario.activo ? 'Activo' : 'Inactivo'}
                        </span>
                        {usuario.prestamos_activos_count && usuario.prestamos_activos_count > 0 && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {usuario.prestamos_activos_count} préstamo(s) activo(s)
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                      <div className="flex items-center text-sm text-gray-600">
                        <Mail className="h-4 w-4 mr-2 text-gray-400" />
                        {usuario.email}
                      </div>
                      {usuario.telefono && (
                        <div className="flex items-center text-sm text-gray-600">
                          <Phone className="h-4 w-4 mr-2 text-gray-400" />
                          {usuario.telefono}
                        </div>
                      )}
                    </div>
                    {usuario.direccion && (
                      <p className="mt-1 text-sm text-gray-500">
                        <span className="font-medium">Dirección:</span> {usuario.direccion}
                      </p>
                    )}
                  </div>
                  <div className="ml-4 flex items-center space-x-2">
                    <Link
                      to={`/usuarios/editar/${usuario.id}`}
                      className="text-blue-600 hover:text-blue-800 p-2 rounded-full hover:bg-blue-100"
                      title="Editar usuario"
                    >
                      <Edit className="h-5 w-5" />
                    </Link>
                    <button
                      onClick={() => eliminarUsuario(usuario.id)}
                      className="text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-100"
                      title="Eliminar usuario"
                      disabled={eliminarMutation.isPending}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default UsuariosList;