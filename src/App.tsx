import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import CajeroDashboard from './components/CajeroDashboard';
import MantenimientoDashboard from './components/MantenimientoDashboard';
import RedirectByRole from './components/RedirectByRole';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token'); // 🔹 Verifica si hay un token
  return token ? children : <Navigate to="/" />; // 🔹 Si no hay token, redirige al login
};

function App() {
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
