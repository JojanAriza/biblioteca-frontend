import { BrowserRouter, Route, Routes } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import Estadisticas from "./components/Estadisticas/Estadisticas";
import LibroForm from "./components/Libros/LibroForm";
import LibrosList from "./components/Libros/LibrosList";
import Navbar from "./components/Navbar";
import PrestamoForm from "./components/Prestamos/PrestamoForm";
import PrestamosList from "./components/Prestamos/PrestamosList";
import UsuarioForm from "./components/Usuarios/UsuarioForm";
import UsuariosList from "./components/Usuarios/UsuariosList";

function Router() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />

            {/* Rutas de Libros */}
            <Route path="/libros" element={<LibrosList />} />
            <Route path="/libros/nuevo" element={<LibroForm />} />
            <Route path="/libros/editar/:id" element={<LibroForm />} />

            {/* Rutas de Usuarios */}
            <Route path="/usuarios" element={<UsuariosList />} />
            <Route path="/usuarios/nuevo" element={<UsuarioForm />} />
            <Route path="/usuarios/editar/:id" element={<UsuarioForm />} />

            {/* Rutas de Préstamos */}
            <Route path="/prestamos" element={<PrestamosList />} />
            <Route path="/prestamos/nuevo" element={<PrestamoForm />} />
            <Route path="/prestamos/editar/:id" element={<PrestamoForm />} />

            {/* Estadísticas */}
            <Route path="/estadisticas" element={<Estadisticas />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default Router;
