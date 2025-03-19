import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import '../assets/AdminDashboard.css';
import { FaSignOutAlt, FaUser, FaChartLine, FaBars, FaTimes } from 'react-icons/fa';
import log from '../utils/logger';

// 🔹 Función para aplicar estilos a los logs
const styledLog = (level: 'info' | 'warn' | 'error' | 'debug', message: string, style: string, ...args: any[]) => {
  if (log[level]) {
    log[level](`%c${message}`, style, ...args);
  }
};

// 🌟 Estilos personalizados para los logs
const styles = {
  info: 'color: blue; font-weight: bold; background: lightblue; padding: 2px 4px; border-radius: 4px;',
  warn: 'color: orange; font-weight: bold; background: lightyellow; padding: 2px 4px; border-radius: 4px;',
  error: 'color: red; font-weight: bold; background: lightcoral; padding: 2px 4px; border-radius: 4px;',
  debug: 'color: green; font-weight: bold; background: lightgreen; padding: 2px 4px; border-radius: 4px;',
};

interface User {
  id: number;
  email: string;
  username: string;
  role: string;
}

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    styledLog('info', '🔍 Verificando autenticación del usuario...', styles.info);
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token || role !== 'admin') {
      styledLog('warn', '⛔ Acceso denegado - Redirigiendo a login', styles.warn);
      alert('Acceso denegado');
      navigate('/');
    } else {
      styledLog('info', '✅ Acceso autorizado - Cargando usuarios...', styles.info);
      fetchUsers();
    }
  }, [navigate]);

  const fetchUsers = async () => {
    try {
      styledLog('info', '📥 Obteniendo lista de usuarios...', styles.info);
      const response = await api.get<User[]>('/admin/users');
      setUsers(response.data);
      setFilteredUsers(response.data);
      styledLog('debug', '👥 Usuarios obtenidos:', styles.debug, response.data);
    } catch (error) {
      styledLog('error', '❌ Error al obtener usuarios:', styles.error, error);
      setError('Error al obtener usuarios');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (id: number, role: string) => {
    try {
      styledLog('info', `🔄 Cambiando rol del usuario con ID ${id} a ${role}`, styles.info);
      await api.put('/admin/users/role', { id, role });
      styledLog('debug', '✅ Rol actualizado correctamente', styles.debug);
      fetchUsers();
    } catch (error: any) {
      styledLog('error', '❌ Error al actualizar el rol:', styles.error, error);
      const errorMessage = error.response?.data?.message || 'Error desconocido';
      alert(`Error al actualizar el rol: ${errorMessage}`);
    }
  };

  const handleDeleteUser = async (id: number) => {
    styledLog('warn', `🗑️ Intentando eliminar usuario con ID ${id}`, styles.warn);
  
    const confirm1 = window.confirm('¿Estás seguro de eliminar este usuario?');
    if (!confirm1) {
      log.info('Eliminación cancelada en la primera confirmación');
      return;
    }
  
    const confirm2 = window.confirm('Esta acción es irreversible. ¿Eliminar usuario?');
    if (!confirm2) {
      styledLog('info', '❌ Eliminación cancelada en la segunda confirmación', styles.info);
      return;
    }
  
    try {
      await api.delete(`/admin/users/${id}`);
      styledLog('info', `✅ Usuario con ID ${id} eliminado correctamente`, styles.info);
      fetchUsers();
    } catch (error: any) {
      styledLog('error', '❌ Error al eliminar usuario:', styles.error, error);
      const errorMessage = error.response?.data?.message || 'Error desconocido';
      alert(`Error al eliminar usuario: ${errorMessage}`);
    }
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value.toLowerCase();
    setSearchQuery(query);
    styledLog('debug', '🔎 Búsqueda:', styles.debug, query);
  
    const filtered = users.filter((user) =>
      user.username.toLowerCase().includes(query) || user.email.toLowerCase().includes(query)
    );
  
    styledLog('debug', '👤 Usuarios filtrados:', styles.debug, filtered);
    setFilteredUsers(filtered);
  };
  

  const handleLogout = () => {
    styledLog('info', '🚪 Cerrando sesión...', styles.info);
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  if (loading) return <p className="text-center">Cargando usuarios...</p>;
  if (error) return <p className="text-red">{error}</p>;

  return (
    <div className="admin-container">
      {/* 🔹 Encabezado con botón de menú */}
      <div className="menu-header">
      <button onClick={() => setMenuOpen(!menuOpen)} className={`menu-btn ${menuOpen ? 'open' : ''}`}>
  {menuOpen ? <FaTimes /> : <FaBars />}
</button>        <h2>Bienvenido, Administrador</h2>
      </div>

      {/* 🔹 Menú lateral deslizante */}
      <div className={`side-menu ${menuOpen ? 'open' : ''}`}>
  <button className="close-menu" onClick={() => setMenuOpen(false)}>
    <FaTimes /> {/* Ícono de "X" para cerrar */}
  </button>
  <h3 className="menu-title">Menú</h3>
  <button onClick={handleLogout} className="menu-option">
    <FaSignOutAlt /> Cerrar Sesión
  </button>
  <button onClick={() => navigate('/empleados')} className="menu-option">
    <FaUser /> Empleados
  </button>
  <button onClick={() => navigate('/ventas')} className="menu-option">
    <FaChartLine /> Ventas
  </button>
</div>


      <div className="admin-panel">
        <h2 className="admin-title">Panel de Administración</h2>

        {/* 🔍 Barra de búsqueda */}
        <input
          type="text"
          className="search-bar"
          placeholder="Buscar por usuario o correo..."
          value={searchQuery}
          onChange={handleSearch}
        />

<table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Email</th>
            <th>Usuario</th>
            <th>Rol</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.email}</td>
              <td>{user.username}</td>
              <td>
                <select
                  value={user.role}
                  onChange={(e) => handleRoleChange(user.id, e.target.value)}
                >
                  <option value="usuario">Usuario</option>
                  <option value="cajero">Cajero</option>
                  <option value="mantenimiento">Mantenimiento</option>
                  <option value="admin">Admin</option>
                </select>
              </td>
              <td>
                <button onClick={() => handleDeleteUser(user.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

        {filteredUsers.length === 0 && <p className="text-center">No se encontraron resultados.</p>}
      </div>
    </div>
  );
};

export default AdminDashboard;