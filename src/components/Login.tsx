import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api'; // Importamos nuestra instancia de axios
import log from '../utils/logger';
import '../assets/Login.css';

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

interface AuthResponse {
  token: string;
  user: {
    id: number;
    email: string;
    username: string;
    role: string;
  };
}

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string>('');
  const [isRegistering, setIsRegistering] = useState(false); // Estado para alternar entre login y registro
  const navigate = useNavigate();

   // 🔹 Agregar clase específica al <body> solo en la vista de login
   useEffect(() => {
    document.body.classList.add('login-body'); 
    return () => {
      document.body.classList.remove('login-body'); // Remover la clase al salir del login
    };
  }, []);

  // Función para manejar el inicio de sesión
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    styledLog('info', '🔑 Intentando iniciar sesión...', styles.info);

    try {
      const response = await api.post<AuthResponse>('/auth/login', { email, password });
      const { token, user } = response.data;

      styledLog('info', `✅ Login exitoso: Usuario ${user.username}`, styles.info);

      localStorage.setItem('token', token);
      localStorage.setItem('role', user.role);

      switch (user.role) {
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
    } catch (error: unknown) {

      styledLog('error', '❌ Error en la autenticación:', styles.error, error);

      if (typeof error === 'object' && error !== null && 'response' in error) {
        const axiosError = error as { response: { data?: { message?: string } } };
        setError(axiosError.response?.data?.message || 'Error en la autenticación');
      } else {
        setError('Ocurrió un error inesperado');
      }
    }
  };

  // Función para manejar el registro de usuario
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    styledLog('info', `📝 Intentando registrar usuario: ${username}`, styles.info);


    try {
      await api.post('/auth/register', { email, username, password });
      styledLog('info', `✅ Registro exitoso para ${username}`, styles.info);

      alert('Registro exitoso. Ahora puedes iniciar sesión.');
      setIsRegistering(false); // Volver al modo de login
    } catch (error: unknown) {

      styledLog('error', '❌ Error en el registro:', styles.error, error);

      if (typeof error === 'object' && error !== null && 'response' in error) {
        const axiosError = error as { response: { data?: { message?: string } } };
        setError(axiosError.response?.data?.message || 'Error en el registro');
      } else {
        setError('Ocurrió un error inesperado');
      }
    }
  };

  return (
    <div className="container">
    <div className="image-section"></div>
    <div className="form-section">
      <h2>{isRegistering ? 'Registro' : 'Login'}</h2>
      <form onSubmit={isRegistering ? handleRegister : handleLogin}>
        {isRegistering && (
          <input 
            type="text" 
            placeholder="Nombre de usuario" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            required 
          />
        )}
        <input 
          type="email" 
          placeholder="Email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          required 
        />
        <input 
          type="password" 
          placeholder="Contraseña" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          required 
        />
        <button type="submit">{isRegistering ? 'Registrarse' : 'Iniciar sesión'}</button>
      </form>

      {error && <p className="error">{error}</p>}

      <p>
        {isRegistering ? '¿Ya tienes una cuenta?' : '¿No tienes cuenta?'} 
        <button onClick={() => setIsRegistering(!isRegistering)}>
          {isRegistering ? 'Iniciar sesión' : 'Registrarse'}
        </button>
      </p>
    </div>
  </div>
  );
};

export default Login;
