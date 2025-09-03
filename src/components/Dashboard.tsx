import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Users, FileText, AlertTriangle, Plus } from 'lucide-react';
import { estadisticasApi } from '../service/api';
import type { ResumenEstadisticas } from '../types';

const Dashboard = () => {
  const { 
    data: estadisticas, 
    isLoading: loading, 
    error 
  } = useQuery<ResumenEstadisticas>({
    queryKey: ['estadisticas', 'resumen'],
    queryFn: () => estadisticasApi.resumen(),
    refetchInterval: 30000, 
    staleTime: 10000 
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
        Error al cargar estadísticas
      </div>
    );
  }

  const cards = [
    {
      title: 'Total de Libros',
      value: estadisticas?.total_libros || 0,
      icon: BookOpen,
      color: 'bg-blue-500',
      link: '/libros'
    },
    {
      title: 'Total de Usuarios',
      value: estadisticas?.total_usuarios || 0,
      icon: Users,
      color: 'bg-green-500',
      link: '/usuarios'
    },
    {
      title: 'Préstamos Activos',
      value: estadisticas?.prestamos_activos || 0,
      icon: FileText,
      color: 'bg-yellow-500',
      link: '/prestamos'
    },
    {
      title: 'Préstamos Vencidos',
      value: estadisticas?.prestamos_vencidos || 0,
      icon: AlertTriangle,
      color: 'bg-red-500',
      link: '/prestamos'
    }
  ];

  const quickActions = [
    { label: 'Nuevo Libro', link: '/libros/nuevo', color: 'bg-blue-500' },
    { label: 'Nuevo Usuario', link: '/usuarios/nuevo', color: 'bg-green-500' },
    { label: 'Nuevo Préstamo', link: '/prestamos/nuevo', color: 'bg-yellow-500' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, index) => (
          <Link
            key={index}
            to={card.link}
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow"
          >
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`${card.color} rounded-md p-3`}>
                    <card.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {card.title}
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {card.value}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Acciones Rápidas
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                to={action.link}
                className={`${action.color} text-white px-4 py-3 rounded-lg flex items-center justify-center space-x-2 hover:opacity-90 transition-opacity`}
              >
                <Plus className="h-5 w-5" />
                <span>{action.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Estado de la Biblioteca
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Libros Disponibles:</span>
                <span className="text-sm font-medium">{estadisticas?.libros_disponibles || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Usuarios Activos:</span>
                <span className="text-sm font-medium">{estadisticas?.usuarios_activos || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Préstamos Vencidos:</span>
                <span className="text-sm font-medium text-red-600">
                  {estadisticas?.prestamos_vencidos || 0}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Enlaces Útiles
            </h3>
            <div className="space-y-2">
              <Link
                to="/estadisticas"
                className="block text-blue-600 hover:text-blue-800 text-sm"
              >
                → Ver estadísticas detalladas
              </Link>
              <Link
                to="/prestamos"
                className="block text-blue-600 hover:text-blue-800 text-sm"
              >
                → Gestionar préstamos
              </Link>
              <Link
                to="/libros"
                className="block text-blue-600 hover:text-blue-800 text-sm"
              >
                → Catálogo de libros
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;