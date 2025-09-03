import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Search, Book } from 'lucide-react';
import { librosApi } from '../../service/api';
import type { Libro } from '../../types';

const LibrosList = () => {
  const [busqueda, setBusqueda] = useState('');
  const [filtroGenero, setFiltroGenero] = useState('');
  const queryClient = useQueryClient();

  const { data: libros = [], isLoading: loading, error } = useQuery({
    queryKey: ['libros'],
    queryFn: librosApi.obtenerTodos
  });

  const eliminarMutation = useMutation({
    mutationFn: (id: number) => librosApi.eliminar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['libros'] });
    },
    onError: (error: { response?: { data?: { error?: string } }; message?: string }) => {
      alert('Error al eliminar libro: ' + (error.response?.data?.error || error.message));
    }
  });

  const eliminarLibro = (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este libro?')) {
      eliminarMutation.mutate(id);
    }
  };

  const librosFiltrados = libros.filter((libro: Libro) => {
    const matchBusqueda = libro.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
                         libro.autor.toLowerCase().includes(busqueda.toLowerCase()) ||
                         libro.isbn?.toLowerCase().includes(busqueda.toLowerCase());
    const matchGenero = !filtroGenero || libro.genero === filtroGenero;
    return matchBusqueda && matchGenero;
  });

  const generos = [...new Set(libros.map((libro: Libro) => libro.genero))];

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
        Error al cargar libros
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Gestión de Libros</h1>
        <Link
          to="/libros/nuevo"
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Nuevo Libro</span>
        </Link>
      </div>

      <div className="bg-white shadow rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Buscar por título, autor o ISBN..."
              className="form-input !pl-10"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <select
            className="form-input"
            value={filtroGenero}
            onChange={(e) => setFiltroGenero(e.target.value)}
          >
            <option value="">Todos los géneros</option>
            {generos.map(genero => (
              <option key={genero} value={genero}>{genero}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        {librosFiltrados.length === 0 ? (
          <div className="text-center py-12">
            <Book className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No hay libros</h3>
            <p className="mt-1 text-sm text-gray-500">
              {libros.length === 0 ? 'Comienza agregando un nuevo libro.' : 'No se encontraron libros con los filtros aplicados.'}
            </p>
            {libros.length === 0 && (
              <div className="mt-6">
                <Link
                  to="/libros/nuevo"
                  className="btn-primary inline-flex items-center space-x-2"
                >
                  <Plus className="h-5 w-5" />
                  <span>Nuevo Libro</span>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {librosFiltrados.map((libro: Libro) => (
              <li key={libro.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium text-gray-900">
                        {libro.titulo}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          libro.cantidad_disponible > 0 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {libro.cantidad_disponible > 0 ? 'Disponible' : 'No disponible'}
                        </span>
                      </div>
                    </div>
                    <div className="mt-1 grid grid-cols-1 md:grid-cols-3 gap-2">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Autor:</span> {libro.autor}
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Género:</span> {libro.genero}
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Disponibles:</span> {libro.cantidad_disponible}/{libro.cantidad_total}
                      </p>
                    </div>
                    {libro.descripcion && (
                      <p className="mt-2 text-sm text-gray-500 line-clamp-2">
                        {libro.descripcion}
                      </p>
                    )}
                    {libro.isbn && (
                      <p className="mt-1 text-xs text-gray-400">
                        ISBN: {libro.isbn}
                      </p>
                    )}
                  </div>
                  <div className="ml-4 flex items-center space-x-2">
                    <Link
                      to={`/libros/editar/${libro.id}`}
                      className="text-blue-600 hover:text-blue-800 p-2 rounded-full hover:bg-blue-100"
                      title="Editar libro"
                    >
                      <Edit className="h-5 w-5" />
                    </Link>
                    <button
                      onClick={() => eliminarLibro(libro.id)}
                      className="text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-100"
                      title="Eliminar libro"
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

export default LibrosList;