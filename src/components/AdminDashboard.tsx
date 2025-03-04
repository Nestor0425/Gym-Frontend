import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api'; // Asegúrate de importar tu instancia de Axios

interface User {
  id: number;
  email: string;
  username: string;
  role: string;
}

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token || role !== 'admin') {
      alert('Acceso denegado');
      navigate('/login');
    } else {
      fetchUsers();
    }
  }, [navigate]);

  const fetchUsers = async () => {
    try {
      const response = await api.get<User[]>('/admin/users');
      setUsers(response.data);
    } catch {
      setError('Error al obtener usuarios');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (id: number, role: string) => {
    try {
      await api.put('/admin/users/role', { id, role });
      fetchUsers();
    } catch (error: any) {
      console.error(error);
      alert(`Error al actualizar el rol: ${error.response?.data?.message || 'Desconocido'}`);
    }
  };

  const handleDeleteUser = async (id: number) => {
    const confirm1 = window.confirm('¿Estás seguro de eliminar este usuario?');
    if (!confirm1) return;
    
    const confirm2 = window.confirm('Esta acción es irreversible. ¿Eliminar usuario?');
    if (!confirm2) return;
    
    try {
      await api.delete(`/admin/users/${id}`);
      fetchUsers();
    } catch (error: any) {
      console.error(error);
      alert(`Error al eliminar usuario: ${error.response?.data?.message || 'Desconocido'}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  if (loading) return <p>Cargando usuarios...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h2>Panel de Administración</h2>
      <button onClick={handleLogout} style={{ marginBottom: '10px', backgroundColor: 'red', color: 'white', padding: '5px 10px', border: 'none', cursor: 'pointer' }}>
        Cerrar Sesión
      </button>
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
    </div>
  );
};

export default AdminDashboard;

