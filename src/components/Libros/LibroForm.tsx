import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Save } from 'lucide-react';
import { librosApi } from '../../service/api';
import type { CrearLibro, ActualizarLibro } from '../../types';

interface FormData {
  titulo: string;
  autor: string;
  genero: string;
  descripcion: string;
  isbn: string;
  cantidad_total: number;
}

interface ValidationErrors {
  titulo?: string;
  autor?: string;
  genero?: string;
  descripcion?: string;
  isbn?: string;
  cantidad_total?: string;
}

const LibroForm = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const esEdicion = Boolean(id);

  const [formData, setFormData] = useState<FormData>({
    titulo: '',
    autor: '',
    genero: '',
    descripcion: '',
    isbn: '',
    cantidad_total: 1
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  const { data, isLoading } = useQuery({
    queryKey: ['libro', id],
    queryFn: () => librosApi.obtenerPorId(Number(id)),
    enabled: esEdicion && !!id
  });

  useEffect(() => {
    if (data && esEdicion) {
      setFormData({
        titulo: data.titulo,
        autor: data.autor,
        genero: data.genero,
        descripcion: data.descripcion || '',
        isbn: data.isbn || '',
        cantidad_total: data.cantidad_total
      });
    }
  }, [data, esEdicion]);

  useEffect(() => {
    if (isLoading === false && esEdicion && !data && id) {
      setError('Error al cargar el libro');
    }
  }, [isLoading, esEdicion, data, id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'cantidad_total' ? parseInt(value) || 1 : value
    }));

    if (validationErrors[name as keyof ValidationErrors]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const validarFormulario = (): boolean => {
    const errores: ValidationErrors = {};

    if (!formData.titulo.trim()) {
      errores.titulo = 'El título es requerido';
    }

    if (!formData.autor.trim()) {
      errores.autor = 'El autor es requerido';
    }

    if (!formData.genero.trim()) {
      errores.genero = 'El género es requerido';
    }

    if (formData.cantidad_total < 1) {
      errores.cantidad_total = 'La cantidad debe ser mayor a 0';
    }

    if (formData.isbn && !/^[\d-]+$/.test(formData.isbn.replace(/-/g, ''))) {
      errores.isbn = 'El ISBN debe contener solo números y guiones';
    }

    setValidationErrors(errores);
    return Object.keys(errores).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validarFormulario()) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const dataToSend: CrearLibro | ActualizarLibro = {
        titulo: formData.titulo,
        autor: formData.autor,
        genero: formData.genero,
        descripcion: formData.descripcion || null,
        isbn: formData.isbn || null,
        cantidad_total: formData.cantidad_total,
        cantidad_disponible: formData.cantidad_total
      };

      if (esEdicion && id) {
        await librosApi.actualizar(Number(id), dataToSend as ActualizarLibro);
      } else {
        await librosApi.crear(dataToSend as CrearLibro);
      }

      navigate('/libros');
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const errorResponse = err as { response?: { status?: number; data?: { errors?: ValidationErrors; error?: string } } };
        if (errorResponse.response?.status === 422) {
          setValidationErrors(errorResponse.response.data?.errors || {});
        } else {
          setError(errorResponse.response?.data?.error || 'Error al guardar el libro');
        }
      } else {
        setError('Error al guardar el libro');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generosPredefinidos = [
    'Ficción', 'No Ficción', 'Misterio', 'Romance', 'Ciencia Ficción',
    'Fantasía', 'Historia', 'Biografía', 'Infantil', 'Juvenil',
    'Educativo', 'Arte', 'Deportes', 'Cocina', 'Viajes'
  ];

  if (isLoading && esEdicion) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/libros')}
          className="btn-secondary flex items-center space-x-2"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Volver</span>
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          {esEdicion ? 'Editar Libro' : 'Nuevo Libro'}
        </h1>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="titulo" className="form-label">
              Título *
            </label>
            <input
              type="text"
              id="titulo"
              name="titulo"
              value={formData.titulo}
              onChange={handleInputChange}
              className={`form-input ${validationErrors.titulo ? 'border-red-500' : ''}`}
              placeholder="Ingrese el título del libro"
            />
            {validationErrors.titulo && (
              <p className="mt-2 text-sm text-red-600">{validationErrors.titulo}</p>
            )}
          </div>

          <div>
            <label htmlFor="autor" className="form-label">
              Autor *
            </label>
            <input
              type="text"
              id="autor"
              name="autor"
              value={formData.autor}
              onChange={handleInputChange}
              className={`form-input ${validationErrors.autor ? 'border-red-500' : ''}`}
              placeholder="Ingrese el nombre del autor"
            />
            {validationErrors.autor && (
              <p className="mt-2 text-sm text-red-600">{validationErrors.autor}</p>
            )}
          </div>

          <div>
            <label htmlFor="genero" className="form-label">
              Género *
            </label>
            <select
              id="genero"
              name="genero"
              value={formData.genero}
              onChange={handleInputChange}
              className={`form-input ${validationErrors.genero ? 'border-red-500' : ''}`}
            >
              <option value="">Selecciona un género</option>
              {generosPredefinidos.map(genero => (
                <option key={genero} value={genero}>{genero}</option>
              ))}
            </select>
            {validationErrors.genero && (
              <p className="mt-2 text-sm text-red-600">{validationErrors.genero}</p>
            )}
          </div>

          <div>
            <label htmlFor="cantidad_total" className="form-label">
              Cantidad Total *
            </label>
            <input
              type="number"
              id="cantidad_total"
              name="cantidad_total"
              value={formData.cantidad_total}
              onChange={handleInputChange}
              min="1"
              className={`form-input ${validationErrors.cantidad_total ? 'border-red-500' : ''}`}
            />
            {validationErrors.cantidad_total && (
              <p className="mt-2 text-sm text-red-600">{validationErrors.cantidad_total}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label htmlFor="isbn" className="form-label">
              ISBN
            </label>
            <input
              type="text"
              id="isbn"
              name="isbn"
              value={formData.isbn}
              onChange={handleInputChange}
              className={`form-input ${validationErrors.isbn ? 'border-red-500' : ''}`}
              placeholder="978-3-16-148410-0"
            />
            {validationErrors.isbn && (
              <p className="mt-2 text-sm text-red-600">{validationErrors.isbn}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label htmlFor="descripcion" className="form-label">
              Descripción
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              rows={4}
              value={formData.descripcion}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Descripción opcional del libro"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/libros')}
            className="btn-secondary"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center space-x-2"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              <Save className="h-5 w-5" />
            )}
            <span>{loading ? 'Guardando...' : 'Guardar'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default LibroForm;