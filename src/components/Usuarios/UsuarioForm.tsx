import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save } from "lucide-react";
import { usuariosApi } from "../../service/api";
import type { CrearUsuario, ActualizarUsuario } from "../../types";

const UsuarioForm = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const esEdicion = Boolean(id);
  const usuarioId = id ? parseInt(id, 10) : undefined;

  const [formData, setFormData] = useState<CrearUsuario>({
    nombre: "",
    email: "",
    telefono: null,
    direccion: null,
    activo: true,
  });

  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  const { isLoading, data } = useQuery({
    queryKey: ["usuario", usuarioId],
    queryFn: () => usuariosApi.obtenerPorId(usuarioId!),
    enabled: esEdicion && usuarioId !== undefined,
  });

  useEffect(() => {
    if (data) {
      setFormData({
        nombre: data.nombre,
        email: data.email,
        telefono: data.telefono,
        direccion: data.direccion,
        activo: data.activo,
      });
    }
  }, [data]);

  useEffect(() => {
    if (esEdicion && usuarioId !== undefined && !isLoading && !data) {
      setError("Error al cargar el usuario");
    }
  }, [esEdicion, usuarioId, isLoading, data]);

  const crearMutation = useMutation({
    mutationFn: (data: CrearUsuario) => usuariosApi.crear(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      navigate("/usuarios");
    },
    onError: (
      err: Error & {
        response?: {
          status?: number;
          data?: { errors?: Record<string, string>; error?: string };
        };
      }
    ) => {
      if (err.response?.status === 422) {
        setValidationErrors(err.response.data?.errors || {});
      } else {
        setError(err.response?.data?.error || "Error al crear el usuario");
      }
    },
  });

  const actualizarMutation = useMutation({
    mutationFn: (data: ActualizarUsuario) =>
      usuariosApi.actualizar(usuarioId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      queryClient.invalidateQueries({ queryKey: ["usuario", usuarioId] });
      navigate("/usuarios");
    },
    onError: (
      err: Error & {
        response?: {
          status?: number;
          data?: { errors?: Record<string, string>; error?: string };
        };
      }
    ) => {
      if (err.response?.status === 422) {
        setValidationErrors(err.response.data?.errors || {});
      } else {
        setError(err.response?.data?.error || "Error al actualizar el usuario");
      }
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : name === "dias_prestamo"
          ? parseInt(value) || 0
          : value || null,
    }));

    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validarFormulario = (): boolean => {
    const errores: Record<string, string> = {};

    if (!formData.nombre.trim()) {
      errores.nombre = "El nombre es requerido";
    }

    if (!formData.email.trim()) {
      errores.email = "El email es requerido";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errores.email = "El email no tiene un formato válido";
    }

    if (formData.telefono && !/^[\d\s+\-()]+$/.test(formData.telefono)) {
      errores.telefono =
        "El teléfono debe contener solo números y símbolos válidos";
    }

    setValidationErrors(errores);
    return Object.keys(errores).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validarFormulario()) {
      return;
    }

    setError(null);

    if (esEdicion) {
      actualizarMutation.mutate(formData);
    } else {
      crearMutation.mutate(formData);
    }
  };

  const loading =
    isLoading || crearMutation.isPending || actualizarMutation.isPending;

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
          onClick={() => navigate("/usuarios")}
          className="btn-secondary flex items-center space-x-2"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Volver</span>
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          {esEdicion ? "Editar Usuario" : "Nuevo Usuario"}
        </h1>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow rounded-lg p-6 space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="nombre" className="form-label">
              Nombre Completo *
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              className={`form-input ${
                validationErrors.nombre ? "border-red-500" : ""
              }`}
              placeholder="Ingrese el nombre completo"
            />
            {validationErrors.nombre && (
              <p className="mt-2 text-sm text-red-600">
                {validationErrors.nombre}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="form-label">
              Email *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className={`form-input ${
                validationErrors.email ? "border-red-500" : ""
              }`}
              placeholder="usuario@ejemplo.com"
            />
            {validationErrors.email && (
              <p className="mt-2 text-sm text-red-600">
                {validationErrors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="telefono" className="form-label">
              Teléfono
            </label>
            <input
              type="tel"
              id="telefono"
              name="telefono"
              value={formData.telefono || ""}
              onChange={handleInputChange}
              className={`form-input ${
                validationErrors.telefono ? "border-red-500" : ""
              }`}
              placeholder="+57 300 123 4567"
            />
            {validationErrors.telefono && (
              <p className="mt-2 text-sm text-red-600">
                {validationErrors.telefono}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="activo" className="form-label">
              Estado
            </label>
            <div className="mt-2">
              <label className="inline-flex items-center">
                <input
                  type="checkbox"
                  id="activo"
                  name="activo"
                  checked={formData.activo}
                  onChange={handleInputChange}
                  className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">
                  Usuario activo
                </span>
              </label>
              <p className="mt-1 text-xs text-gray-500">
                Los usuarios inactivos no pueden realizar préstamos
              </p>
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="direccion" className="form-label">
              Dirección
            </label>
            <input
              type="text"
              id="direccion"
              name="direccion"
              value={formData.direccion || ""}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Dirección completa"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate("/usuarios")}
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
            <span>{loading ? "Guardando..." : "Guardar"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default UsuarioForm;
