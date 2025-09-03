import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save, Calendar, User, Book } from "lucide-react";
import { prestamosApi, usuariosApi, librosApi } from "../../service/api";
import type { Usuario, Libro, Prestamo, CrearPrestamo } from "../../types";

interface FormData {
  usuario_id: string;
  libro_id: string;
  fecha_prestamo: string;
  dias_prestamo: number;
  observaciones: string;
}

interface ValidationErrors {
  usuario_id?: string;
  libro_id?: string;
  fecha_prestamo?: string;
  dias_prestamo?: string;
}

interface ActualizarPrestamoData {
  fecha_devolucion_esperada: string;
  observaciones: string;
}

const PrestamoForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const esEdicion = Boolean(id);

  const [formData, setFormData] = useState<FormData>({
    usuario_id: "",
    libro_id: "",
    fecha_prestamo: new Date().toISOString().split("T")[0],
    dias_prestamo: 7,
    observaciones: "",
  });

  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {}
  );
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: usuariosData = [], isLoading: usuariosLoading } = useQuery({
    queryKey: ["usuarios"],
    queryFn: usuariosApi.obtenerTodos,
  });

  const { data: librosData = [], isLoading: librosLoading } = useQuery({
    queryKey: ["libros"],
    queryFn: librosApi.obtenerTodos,
  });

  const { data: prestamoData, isLoading: prestamoLoading } = useQuery({
    queryKey: ["prestamo", id],
    queryFn: () => prestamosApi.obtenerPorId(Number(id)),
    enabled: esEdicion && Boolean(id),
  });

  useEffect(() => {
    if (prestamoData && esEdicion) {
      const fechaPrestamo = new Date(prestamoData.fecha_prestamo);
      const fechaDevolucion = new Date(prestamoData.fecha_devolucion_esperada);
      const diasPrestamo = Math.ceil(
        (fechaDevolucion.getTime() - fechaPrestamo.getTime()) /
          (1000 * 60 * 60 * 24)
      );

      setFormData({
        usuario_id: prestamoData.usuario_id.toString(),
        libro_id: prestamoData.libro_id.toString(),
        fecha_prestamo: prestamoData.fecha_prestamo,
        dias_prestamo: diasPrestamo,
        observaciones: prestamoData.observaciones || "",
      });
    }
  }, [prestamoData, esEdicion]);

  const prestamoMutation = useMutation({
    mutationFn: async (data: CrearPrestamo | ActualizarPrestamoData) => {
      if (esEdicion && id) {
        return prestamosApi.actualizar(Number(id), data as Partial<Prestamo>);
      } else {
        return prestamosApi.crear(data as CrearPrestamo);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prestamos"] });
      navigate("/prestamos");
    },
    onError: (error: {
      response?: {
        status: number;
        data: { errors?: ValidationErrors; error?: string };
      };
    }) => {
      if (error.response?.status === 422) {
        setValidationErrors(error.response.data.errors || {});
      } else {
        setSubmitError(
          error.response?.data?.error || "Error al guardar el préstamo"
        );
      }
    },
  });

const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
  const { name, value } = e.target;
  
  const newValue = name === 'dias_prestamo' ? (value === '' ? '' : parseInt(value) || 1) : value;
  
  
  setFormData(prev => ({
    ...prev,
    [name]: newValue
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

  if (!formData.usuario_id) {
    errores.usuario_id = 'Debe seleccionar un usuario';
  }

  if (!formData.libro_id) {
    errores.libro_id = 'Debe seleccionar un libro';
  }

  if (!formData.fecha_prestamo) {
    errores.fecha_prestamo = 'La fecha de préstamo es requerida';
  }

  // Verificar que dias_prestamo sea un número válido
  const diasNum = parseInt(formData.dias_prestamo.toString()) || 0;
  if (!diasNum || diasNum < 1 || diasNum > 30) {
    errores.dias_prestamo = 'Los días de préstamo deben estar entre 1 y 30';
  }

  // Validar que la fecha no sea futura
  if (new Date(formData.fecha_prestamo) > new Date()) {
    errores.fecha_prestamo = 'La fecha de préstamo no puede ser futura';
  }

  setValidationErrors(errores);
  return Object.keys(errores).length === 0;
};

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!validarFormulario()) {
    return;
  }

  setSubmitError(null);

  if (esEdicion) {
    const fechaDevolucion = new Date(formData.fecha_prestamo);
    fechaDevolucion.setDate(fechaDevolucion.getDate() + formData.dias_prestamo);
    
    const dataToSend = {
      fecha_devolucion_esperada: fechaDevolucion.toISOString().split('T')[0],
      observaciones: formData.observaciones
    };
    
    prestamoMutation.mutate(dataToSend);
  } else {
    const nuevoPrestamo: CrearPrestamo = {
      usuario_id: Number(formData.usuario_id),
      libro_id: Number(formData.libro_id),
      fecha_prestamo: formData.fecha_prestamo,
      dias_prestamo: Number(formData.dias_prestamo),
      observaciones: formData.observaciones || undefined
    };

    prestamoMutation.mutate(nuevoPrestamo);
  }
};

  const calcularFechaDevolucion = (): string => {
    if (formData.fecha_prestamo && formData.dias_prestamo) {
      const fecha = new Date(formData.fecha_prestamo);
      fecha.setDate(fecha.getDate() + formData.dias_prestamo);
      return fecha.toLocaleDateString("es-CO");
    }
    return "";
  };

  const usuariosDisponibles = esEdicion
    ? usuariosData
    : usuariosData.filter((u: Usuario) => u.activo);
  const librosDisponibles = esEdicion
    ? librosData
    : librosData.filter((l: Libro) => l.cantidad_disponible > 0);

  const usuarioSeleccionado = usuariosData.find(
    (u: Usuario) => u.id === Number(formData.usuario_id)
  );
  const libroSeleccionado = librosData.find(
    (l: Libro) => l.id === Number(formData.libro_id)
  );

  const isLoading =
    usuariosLoading || librosLoading || (esEdicion && prestamoLoading);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate("/prestamos")}
          className="btn-secondary flex items-center space-x-2"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Volver</span>
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          {esEdicion ? "Editar Préstamo" : "Nuevo Préstamo"}
        </h1>
      </div>

      {submitError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {submitError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow rounded-lg p-6 space-y-6"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="usuario_id"
                className="form-label flex items-center space-x-2"
              >
                <User className="h-5 w-5" />
                <span>Usuario *</span>
              </label>
              <select
                id="usuario_id"
                name="usuario_id"
                value={formData.usuario_id}
                onChange={handleInputChange}
                disabled={esEdicion}
                className={`form-input ${
                  validationErrors.usuario_id ? "border-red-500" : ""
                }`}
              >
                <option value="">Seleccionar usuario</option>
                {usuariosDisponibles.map((usuario: Usuario) => (
                  <option key={usuario.id} value={usuario.id}>
                    {usuario.nombre} - {usuario.email}
                  </option>
                ))}
              </select>
              {validationErrors.usuario_id && (
                <p className="mt-2 text-sm text-red-600">
                  {validationErrors.usuario_id}
                </p>
              )}

              {usuarioSeleccionado && (
                <div className="mt-2 p-3 bg-blue-50 rounded-md">
                  <p className="text-sm text-blue-800">
                    <strong>Email:</strong> {usuarioSeleccionado.email}
                  </p>
                  {usuarioSeleccionado.telefono && (
                    <p className="text-sm text-blue-800">
                      <strong>Teléfono:</strong> {usuarioSeleccionado.telefono}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="libro_id"
                className="form-label flex items-center space-x-2"
              >
                <Book className="h-5 w-5" />
                <span>Libro *</span>
              </label>
              <select
                id="libro_id"
                name="libro_id"
                value={formData.libro_id}
                onChange={handleInputChange}
                disabled={esEdicion}
                className={`form-input ${
                  validationErrors.libro_id ? "border-red-500" : ""
                }`}
              >
                <option value="">Seleccionar libro</option>
                {librosDisponibles.map((libro: Libro) => (
                  <option key={libro.id} value={libro.id}>
                    {libro.titulo} - {libro.autor}
                  </option>
                ))}
              </select>
              {validationErrors.libro_id && (
                <p className="mt-2 text-sm text-red-600">
                  {validationErrors.libro_id}
                </p>
              )}

              {libroSeleccionado && (
                <div className="mt-2 p-3 bg-green-50 rounded-md">
                  <p className="text-sm text-green-800">
                    <strong>Género:</strong> {libroSeleccionado.genero}
                  </p>
                  <p className="text-sm text-green-800">
                    <strong>Disponibles:</strong>{" "}
                    {libroSeleccionado.cantidad_disponible}/
                    {libroSeleccionado.cantidad_total}
                  </p>
                  {libroSeleccionado.isbn && (
                    <p className="text-sm text-green-800">
                      <strong>ISBN:</strong> {libroSeleccionado.isbn}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label
              htmlFor="fecha_prestamo"
              className="form-label flex items-center space-x-2"
            >
              <Calendar className="h-5 w-5" />
              <span>Fecha de Préstamo *</span>
            </label>
            <input
              type="date"
              id="fecha_prestamo"
              name="fecha_prestamo"
              value={formData.fecha_prestamo}
              onChange={handleInputChange}
              max={new Date().toISOString().split("T")[0]}
              className={`form-input ${
                validationErrors.fecha_prestamo ? "border-red-500" : ""
              }`}
            />
            {validationErrors.fecha_prestamo && (
              <p className="mt-2 text-sm text-red-600">
                {validationErrors.fecha_prestamo}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="dias_prestamo" className="form-label">
              Días de Préstamo *
            </label>
            <input
              type="number"
              id="dias_prestamo"
              name="dias_prestamo"
              value={formData.dias_prestamo === 0 ? "" : formData.dias_prestamo}
              onChange={handleInputChange}
              min="1"
              max="30"
              className={`form-input ${
                validationErrors.dias_prestamo ? "border-red-500" : ""
              }`}
            />
            {validationErrors.dias_prestamo && (
              <p className="mt-2 text-sm text-red-600">
                {validationErrors.dias_prestamo}
              </p>
            )}
          </div>

          <div>
            <label className="form-label">Fecha de Devolución</label>
            <div className="form-input bg-gray-50 flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-gray-400" />
              <span className="text-gray-700">
                {calcularFechaDevolucion() || "Calculando..."}
              </span>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="observaciones" className="form-label">
            Observaciones
          </label>
          <textarea
            id="observaciones"
            name="observaciones"
            rows={3}
            value={formData.observaciones}
            onChange={handleInputChange}
            className="form-input"
            placeholder="Observaciones opcionales sobre el préstamo"
          />
        </div>

        {!esEdicion && formData.usuario_id && formData.libro_id && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <h4 className="text-sm font-medium text-yellow-800 mb-2">
              Resumen del Préstamo:
            </h4>
            <div className="text-sm text-yellow-700 space-y-1">
              <p>
                <strong>Usuario:</strong> {usuarioSeleccionado?.nombre}
              </p>
              <p>
                <strong>Libro:</strong> {libroSeleccionado?.titulo}
              </p>
              <p>
                <strong>Fecha de préstamo:</strong>{" "}
                {new Date(formData.fecha_prestamo).toLocaleDateString("es-CO")}
              </p>
              <p>
                <strong>Fecha de devolución:</strong>{" "}
                {calcularFechaDevolucion()}
              </p>
              <p>
                <strong>Duración:</strong> {formData.dias_prestamo} días
              </p>
            </div>
          </div>
        )}

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate("/prestamos")}
            className="btn-secondary"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={prestamoMutation.isPending}
            className="btn-primary flex items-center space-x-2"
          >
            {prestamoMutation.isPending ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              <Save className="h-5 w-5" />
            )}
            <span>
              {prestamoMutation.isPending ? "Guardando..." : "Guardar"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default PrestamoForm;
