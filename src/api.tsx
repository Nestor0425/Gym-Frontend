import axios from 'axios';

// Crear instancia de Axios con configuración base
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // Usa la variable de entorno en Vite
});

// Interceptor para agregar el token a todas las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = {
        ...config.headers, // Asegurar que headers no sea undefined
        Authorization: `Bearer ${token}`,
      };
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de respuestas para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('Token expirado. Redirigiendo al login...');

      // Eliminar credenciales y redirigir
      localStorage.removeItem('token');
      localStorage.removeItem('role');

      window.location.href = '/'; // Redirigir al login
    }
    return Promise.reject(error);
  }
);

export default api;
