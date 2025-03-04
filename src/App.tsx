import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import CajeroDashboard from './components/CajeroDashboard';
import MantenimientoDashboard from './components/MantenimientoDashboard';
import RedirectByRole from './components/RedirectByRole';

const PrivateRoute = ({ element }: { element: React.ReactElement }) => {
  const token = localStorage.getItem('token'); // 🔹 Verifica si hay un token
  return token ? element : <Navigate to="/" />; // 🔹 Si no hay token, redirige al login
};

function App() {
  return (
    <>
      <RedirectByRole />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/admin-dashboard" element={<PrivateRoute element={<AdminDashboard />} />} />
        <Route path="/user-dashboard" element={<PrivateRoute element={<UserDashboard />} />} />
        <Route path="/cajero-dashboard" element={<PrivateRoute element={<CajeroDashboard />} />} />
        <Route path="/mantenimiento-dashboard" element={<PrivateRoute element={<MantenimientoDashboard />} />} />
      </Routes>
    </>
  );
}

export default App;
