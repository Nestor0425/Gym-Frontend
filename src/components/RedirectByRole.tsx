import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const RedirectByRole = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem('role');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return; // Si no hay token, no hacer nada

    switch (role) {
      case 'admin':
        navigate('/admin-dashboard');
        break;
      case 'cajero':
        navigate('/cajero-dashboard');
        break;
      case 'mantenimiento':
        navigate('/mantenimiento-dashboard');
        break;
      default:
        navigate('/user-dashboard');
    }
  }, [navigate, role, token]);

  return null;
};

export default RedirectByRole;
