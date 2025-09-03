import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Search, FileText, RotateCcw, Calendar, AlertTriangle } from 'lucide-react';
import { prestamosApi } from '../../service/api';
import type { Prestamo, PrestamosResponse } from '../../types';

const PrestamosList = () => {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const queryClient = useQueryClient();

  const { 
    data: prestamos = [], 
    isLoading: loading, 
    error 
  } = useQuery<PrestamosResponse>({
    queryKey: ['prestamos'],
    queryFn: () => prestamosApi.obtenerTodos(),
    refetchInterval: 60000,
    staleTime: 30000
  });

  const devolverMutation = useMutation({
    mutationFn: ({ id, observaciones }: { id: number; observaciones?: string | null }) => 
      prestamosApi.devolver(id, observaciones),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prestamos'] });
    },
    onError: (error: unknown) => {
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { error?: string } } }).response?.data?.error
        : error instanceof Error 
        ? error.message 
        : 'Error desconocido';
      alert('Error al devolver libro: ' + errorMessage);
    }
  });

  const eliminarMutation = useMutation({
    mutationFn: (id: number) => prestamosApi.eliminar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prestamos'] });
    },
    onError: (error: unknown) => {
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { error?: string } } }).response?.data?.error
        : error instanceof Error 
        ? error.message 
        : 'Error desconocido';
      alert('Error al eliminar préstamo: ' + errorMessage);
    }
  });

  const devolverLibro = async (id: number, titulo: string) => {
    const observaciones = prompt(`¿Deseas agregar observaciones para la devolución de "${titulo}"?`);
    devolverMutation.mutate({ id, observaciones });
  };

  const eliminarPrestamo = async (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este préstamo?')) {
      eliminarMutation.mutate(id);
    }
  };

  const formatearFecha = (fecha: string): string => {
    return new Date(fecha).toLocaleDateString('es-CO');
  };

  const estaVencido = (fechaDevolucion: string, estado: string): boolean => {
    return estado === 'activo' && new Date(fechaDevolucion) < new Date();
  };

  const diasRetraso = (fechaDevolucion: string): number => {
    const hoy = new Date();
    const fechaLimite = new Date(fechaDevolucion);
    if (fechaLimite >= hoy) return 0;
    
    const diffTime = hoy.getTime() - fechaLimite.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const prestamosFiltrados = prestamos.filter((prestamo: Prestamo) => {
    const matchBusqueda = prestamo.usuario?.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                         prestamo.libro?.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
                         prestamo.libro?.autor.toLowerCase().includes(busqueda.toLowerCase());
    const matchEstado = !filtroEstado || prestamo.estado === filtroEstado;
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
        Error al cargar préstamos
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Gestión de Préstamos</h1>
        <Link
          to="/prestamos/nuevo"
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Nuevo Préstamo</span>
        </Link>
      </div>

      <div className="bg-white shadow rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Buscar por usuario, título o autor..."
              className="form-input !pl-10"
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
            <option value="devuelto">Devueltos</option>
            <option value="vencido">Vencidos</option>
          </select>
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        {prestamosFiltrados.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No hay préstamos</h3>
            <p className="mt-1 text-sm text-gray-500">
              {prestamos.length === 0 ? 'Comienza registrando un nuevo préstamo.' : 'No se encontraron préstamos con los filtros aplicados.'}
            </p>
            {prestamos.length === 0 && (
              <div className="mt-6">
                <Link
                  to="/prestamos/nuevo"
                  className="btn-primary inline-flex items-center space-x-2"
                >
                  <Plus className="h-5 w-5" />
                  <span>Nuevo Préstamo</span>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {prestamosFiltrados.map((prestamo: Prestamo) => {
              const vencido = estaVencido(prestamo.fecha_devolucion_esperada, prestamo.estado);
              const dias = vencido ? diasRetraso(prestamo.fecha_devolucion_esperada) : 0;
              
              return (
                <li key={prestamo.id} className="px-6 py-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <h3 className="text-lg font-medium text-gray-900">
                            {prestamo.libro?.titulo}
                          </h3>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            prestamo.estado === 'activo' 
                              ? vencido 
                                ? 'bg-red-100 text-red-800' 
                                : 'bg-yellow-100 text-yellow-800'
                              : prestamo.estado === 'devuelto'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {prestamo.estado === 'activo' && vencido ? 'Vencido' : prestamo.estado}
                          </span>
                          {vencido && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              {dias} día{dias !== 1 ? 's' : ''} de retraso
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Usuario:</span> {prestamo.usuario?.nombre}
                        </div>
                        <div>
                          <span className="font-medium">Autor:</span> {prestamo.libro?.autor}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          <span className="font-medium">Préstamo:</span> {formatearFecha(prestamo.fecha_prestamo)}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          <span className="font-medium">Devolución esperada:</span> 
                          <span className={vencido ? 'text-red-600 font-medium' : ''}>
                            {formatearFecha(prestamo.fecha_devolucion_esperada)}
                          </span>
                        </div>
                        {prestamo.fecha_devolucion_real && (
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            <span className="font-medium">Devuelto:</span> {formatearFecha(prestamo.fecha_devolucion_real)}
                          </div>
                        )}
                      </div>
                      
                      {prestamo.observaciones && (
                        <p className="mt-2 text-sm text-gray-500">
                          <span className="font-medium">Observaciones:</span> {prestamo.observaciones}
                        </p>
                      )}
                    </div>
                    
                    <div className="ml-4 flex items-center space-x-2">
                      {prestamo.estado === 'activo' && (
                        <button
                          onClick={() => devolverLibro(prestamo.id, prestamo.libro?.titulo || 'Libro')}
                          disabled={devolverMutation.isPending}
                          className="text-green-600 hover:text-green-800 p-2 rounded-full hover:bg-green-100 disabled:opacity-50"
                          title="Devolver libro"
                        >
                          <RotateCcw className="h-5 w-5" />
                        </button>
                      )}
                      
                      <Link
                        to={`/prestamos/editar/${prestamo.id}`}
                        className="text-blue-600 hover:text-blue-800 p-2 rounded-full hover:bg-blue-100"
                        title="Editar préstamo"
                      >
                        <Edit className="h-5 w-5" />
                      </Link>
                      
                      <button
                        onClick={() => eliminarPrestamo(prestamo.id)}
                        disabled={prestamo.estado === 'activo' || eliminarMutation.isPending}
                        className="text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-red-100 disabled:opacity-50"
                        title="Eliminar préstamo"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default PrestamosList;