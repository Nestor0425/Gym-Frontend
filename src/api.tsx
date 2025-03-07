import axios from 'axios';

// Crear instancia de Axios con configuración base
const api = axios.create({
  baseURL: 'https://backend-lqzw.onrender.com', // Ajusta la URL de tu API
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

export default api;
