import { useQuery } from '@tanstack/react-query';
import { BarChart3, TrendingUp, Users, BookOpen, Calendar, Award, Target, Activity } from 'lucide-react';
import { estadisticasApi } from '../../service/api';
import type { ResumenEstadisticas, LibroMasPrestado, UsuarioMasActivo, PrestamoPorMes, GeneroPopular } from '../../types';

const Estadisticas = () => {
  const { data: resumen, isLoading: loadingResumen } = useQuery<ResumenEstadisticas>({
    queryKey: ['estadisticas', 'resumen'],
    queryFn: estadisticasApi.resumen
  });

  const { data: librosMasPrestados = [] } = useQuery<LibroMasPrestado[]>({
    queryKey: ['estadisticas', 'libros-mas-prestados'],
    queryFn: estadisticasApi.librosMasPrestados
  });

  const { data: usuariosMasActivos = [] } = useQuery<UsuarioMasActivo[]>({
    queryKey: ['estadisticas', 'usuarios-mas-activos'],
    queryFn: estadisticasApi.usuariosMasActivos
  });

  const { data: prestamosPorMes = [] } = useQuery<PrestamoPorMes[]>({
    queryKey: ['estadisticas', 'prestamos-por-mes'],
    queryFn: estadisticasApi.prestamosPorMes
  });

  const { data: generosPopulares = [] } = useQuery<GeneroPopular[]>({
    queryKey: ['estadisticas', 'generos-populares'],
    queryFn: estadisticasApi.generosPopulares
  });

  const formatearMes = (item: PrestamoPorMes) => {
    if (typeof item.mes === 'number') {
      const añoActual = new Date().getFullYear();
      const fecha = new Date(añoActual, item.mes - 1);
      return fecha.toLocaleDateString('es-ES', { 
        month: 'long', 
        year: 'numeric' 
      });
    } else if (typeof item.mes === 'string') {
      if (item.mes.includes('-')) {
        const partes = item.mes.split('-');
        if (partes.length === 2) {
          const [parte1, parte2] = partes;
          let año, mes;
          
          if (parte1.length === 4) {
            año = parseInt(parte1);
            mes = parseInt(parte2);
          } else {
            año = parseInt(parte2);
            mes = parseInt(parte1);
          }
          
          if (!isNaN(año) && !isNaN(mes) && mes >= 1 && mes <= 12) {
            const fecha = new Date(año, mes - 1);
            return fecha.toLocaleDateString('es-ES', { 
              month: 'long', 
              year: 'numeric' 
            });
          }
        }
      }
      
      const fecha = new Date(item.mes);
      if (!isNaN(fecha.getTime())) {
        return fecha.toLocaleDateString('es-ES', { 
          month: 'long', 
          year: 'numeric' 
        });
      }
      
      return item.mes;
    }
    return 'Mes no disponible';
  };

  const calcularTasaPrestamosActivos = () => {
    if (!resumen?.total_libros || !resumen?.prestamos_activos) return 0;
    return Math.round((resumen.prestamos_activos / resumen.total_libros) * 100);
  };

  const calcularPorcentajeUsuariosActivos = () => {
    if (!resumen?.total_usuarios || !resumen?.usuarios_activos) return 0;
    return Math.round((resumen.usuarios_activos / resumen.total_usuarios) * 100);
  };

  const calcularPromedioPrestamos = () => {
    if (!resumen?.usuarios_activos || resumen.usuarios_activos === 0) return 0;
    const totalPrestamos = usuariosMasActivos.reduce((sum, usuario) => sum + (usuario.total_prestamos || 0), 0);
    return totalPrestamos > 0 ? Math.round(totalPrestamos / resumen.usuarios_activos) : 0;
  };

  const calcularTasaVencimiento = () => {
    if (!resumen?.prestamos_activos || !resumen?.prestamos_vencidos) return 0;
    const totalPrestamos = resumen.prestamos_activos + resumen.prestamos_vencidos;
    if (totalPrestamos === 0) return 0;
    return Math.round((resumen.prestamos_vencidos / totalPrestamos) * 100);
  };

  if (loadingResumen) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <BarChart3 className="h-8 w-8 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-900">Estadísticas de la Biblioteca</h1>
      </div>

      {/* Resumen general */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="bg-blue-500 rounded-md p-3">
                  <BookOpen className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total de Libros
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {resumen?.total_libros?.toLocaleString() || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="bg-green-500 rounded-md p-3">
                  <Users className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total de Usuarios
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {resumen?.total_usuarios?.toLocaleString() || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="bg-yellow-500 rounded-md p-3">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Préstamos Activos
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {resumen?.prestamos_activos?.toLocaleString() || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="bg-red-500 rounded-md p-3">
                  <Calendar className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Préstamos Vencidos
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {resumen?.prestamos_vencidos?.toLocaleString() || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4 flex items-center">
              <Award className="h-5 w-5 mr-2 text-yellow-500" />
              Libros Más Prestados
            </h3>
            <div className="space-y-3">
              {librosMasPrestados.slice(0, 10).map((libro, index) => (
                <div key={`libro-${index}-${libro.titulo}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                        index === 0 ? 'bg-yellow-500' : 
                        index === 1 ? 'bg-gray-400' : 
                        index === 2 ? 'bg-yellow-600' : 
                        'bg-blue-500'
                      }`}>
                        {index + 1}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate" title={libro.titulo}>
                        {libro.titulo}
                      </p>
                      <p className="text-sm text-gray-500 truncate" title={libro.autor}>
                        {libro.autor}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {libro.total_prestamos?.toLocaleString()} préstamos
                  </div>
                </div>
              ))}
              {librosMasPrestados.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  No hay datos de préstamos disponibles
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4 flex items-center">
              <Users className="h-5 w-5 mr-2 text-blue-500" />
              Usuarios Más Activos
            </h3>
            <div className="space-y-3">
              {usuariosMasActivos.slice(0, 10).map((usuario, index) => (
                <div key={`usuario-${index}-${usuario.nombre}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                        index === 0 ? 'bg-green-500' : 
                        index === 1 ? 'bg-blue-400' : 
                        index === 2 ? 'bg-green-600' : 
                        'bg-gray-500'
                      }`}>
                        {index + 1}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate" title={usuario.nombre}>
                        {usuario.nombre}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {usuario.total_prestamos?.toLocaleString()} préstamos
                  </div>
                </div>
              ))}
              {usuariosMasActivos.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  No hay datos de usuarios disponibles
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4 flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-purple-500" />
              Préstamos por Mes
            </h3>
            <div className="space-y-3">
              {prestamosPorMes.map((item, index) => (
                <div key={`mes-${index}-${item.mes}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-900">
                    {formatearMes(item)}
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-sm font-medium text-gray-900">
                      {item.total?.toLocaleString()} préstamos
                    </div>
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-500 h-2 rounded-full transition-all duration-300" 
                        style={{ 
                          width: `${Math.min(100, (item.total / Math.max(...prestamosPorMes.map(p => p.total || 0))) * 100)}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
              {prestamosPorMes.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  No hay datos de préstamos por mes
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4 flex items-center">
              <BookOpen className="h-5 w-5 mr-2 text-indigo-500" />
              Géneros Más Populares
            </h3>
            <div className="space-y-3">
              {generosPopulares.map((genero, index) => (
                <div key={`genero-${index}-${genero.genero}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-900">
                    {genero.genero}
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-sm font-medium text-gray-900">
                      {genero.total_prestamos?.toLocaleString()} préstamos
                    </div>
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-indigo-500 h-2 rounded-full transition-all duration-300" 
                        style={{ 
                          width: `${Math.min(100, (genero.total_prestamos / Math.max(...generosPopulares.map(g => g.total_prestamos || 0))) * 100)}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
              {generosPopulares.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  No hay datos de géneros disponibles
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Métricas de Rendimiento
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-400">
              <div className="flex items-center">
                <Target className="h-8 w-8 text-purple-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-purple-900">Libros en Préstamo</p>
                  <p className="text-2xl font-bold text-purple-900">
                    {calcularTasaPrestamosActivos()}%
                  </p>
                  <p className="text-xs text-purple-700">
                    de la colección total
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-400">
              <div className="flex items-center">
                <Activity className="h-8 w-8 text-green-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-900">Usuarios Activos</p>
                  <p className="text-2xl font-bold text-green-900">
                    {calcularPorcentajeUsuariosActivos()}%
                  </p>
                  <p className="text-xs text-green-700">
                    del total registrado
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-400">
              <div className="flex items-center">
                <BookOpen className="h-8 w-8 text-blue-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-blue-900">Libros Disponibles</p>
                  <p className="text-2xl font-bold text-blue-900">
                    {resumen?.libros_disponibles?.toLocaleString() || 0}
                  </p>
                  <p className="text-xs text-blue-700">
                    listos para préstamo
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-400">
              <div className="flex items-center">
                <Calendar className="h-8 w-8 text-red-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-red-900">Tasa Vencimiento</p>
                  <p className="text-2xl font-bold text-red-900">
                    {calcularTasaVencimiento()}%
                  </p>
                  <p className="text-xs text-red-700">
                    préstamos vencidos
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Análisis de Uso
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-indigo-50 p-4 rounded-lg border-l-4 border-indigo-400">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-indigo-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-indigo-900">Promedio Préstamos</p>
                  <p className="text-2xl font-bold text-indigo-900">
                    {calcularPromedioPrestamos()}
                  </p>
                  <p className="text-xs text-indigo-700">
                    por usuario activo
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-teal-50 p-4 rounded-lg border-l-4 border-teal-400">
              <div className="flex items-center">
                <TrendingUp className="h-8 w-8 text-teal-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-teal-900">Eficiencia</p>
                  <p className="text-2xl font-bold text-teal-900">
                    {100 - calcularTasaVencimiento()}%
                  </p>
                  <p className="text-xs text-teal-700">
                    devoluciones a tiempo
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-orange-50 p-4 rounded-lg border-l-4 border-orange-400">
              <div className="flex items-center">
                <Calendar className="h-8 w-8 text-orange-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-orange-900">Rotación Mensual</p>
                  <p className="text-2xl font-bold text-orange-900">
                    {prestamosPorMes.length > 0 ? Math.round(prestamosPorMes.reduce((sum, mes) => sum + (mes.total || 0), 0) / prestamosPorMes.length) : 0}
                  </p>
                  <p className="text-xs text-orange-700">
                    préstamos promedio
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-pink-50 p-4 rounded-lg border-l-4 border-pink-400">
              <div className="flex items-center">
                <BarChart3 className="h-8 w-8 text-pink-500" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-pink-900">Capacidad Usada</p>
                  <p className="text-2xl font-bold text-pink-900">
                    {resumen?.total_usuarios && resumen?.usuarios_activos ? 
                      Math.round(((resumen.usuarios_activos / resumen.total_usuarios) + (calcularTasaPrestamosActivos() / 100)) / 2 * 100) : 0}%
                  </p>
                  <p className="text-xs text-pink-700">
                    uso general
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Estadisticas;