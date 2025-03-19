import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import log from './utils/logger'; // 🔹 Importamos el logger
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import CajeroDashboard from './components/CajeroDashboard';
import MantenimientoDashboard from './components/MantenimientoDashboard';
import RedirectByRole from './components/RedirectByRole';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token'); // 🔹 Verifica si hay un token
  if (!token) {
    log.warn('Acceso denegado: No hay token, redirigiendo al login');
    return <Navigate to="/" />;
  }

  log.info('Acceso permitido: Token válido');
  return children;
};

function App() {
  log.info('Renderizando App.tsx');

  return (
    <>
      <RedirectByRole />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          path="/admin-dashboard"
          element={
            <PrivateRoute>
              <AdminDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/user-dashboard"
          element={
            <PrivateRoute>
              <UserDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/cajero-dashboard"
          element={
            <PrivateRoute>
              <CajeroDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/mantenimiento-dashboard"
          element={
            <PrivateRoute>
              <MantenimientoDashboard />
            </PrivateRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
