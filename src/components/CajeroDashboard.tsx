import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

interface Pago {
  id?: number;
  nombre_cliente: string;
  correo: string;
  telefono: string;
  metodo_pago: 'efectivo' | 'tarjeta';
  monto: number;
  monto_recibido?: number | null;
  cambio?: number | null;
  fecha: string;
}

const CajeroDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nombre_cliente: '',
    correo: '',
    telefono: '',
    metodo_pago: 'efectivo',
    monto: '',
    monto_recibido: ''
  });

  useEffect(() => {
    const fetchPagos = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No hay token de autenticación. Inicia sesión.');

        const response = await api.get<Pago[]>('/api/pagos', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        setPagos(response.data);
      } catch (error) {
        console.error('❌ Error al obtener pagos:', error);
        setError('Error al cargar los pagos. Intenta nuevamente.');
      } finally {
        setLoading(false);
      }
    };

    fetchPagos();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // ✅ Definir `dataToSend` con `Partial` para hacer `monto_recibido` opcional
    const dataToSend: Partial<typeof formData> = { ...formData };

    // ✅ Si el pago es con tarjeta, asignar `undefined` a `monto_recibido`
    if (formData.metodo_pago === 'tarjeta') {
      delete dataToSend.monto_recibido;
    }

    console.log('📤 Enviando datos:', dataToSend); // 🔍 Depuración

    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No hay token de autenticación.');

      const response = await api.post<Pago>('/api/pagos', dataToSend, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      console.log('✅ Respuesta del servidor:', response.data);
      setPagos([response.data, ...pagos]);

      setFormData({
        nombre_cliente: '',
        correo: '',
        telefono: '',
        metodo_pago: 'efectivo',
        monto: '',
        monto_recibido: ''
      });

    } catch (error) {
      console.error('❌ Error al registrar pago:', error);
      setError('Error al registrar pago. Revisa los datos e inténtalo de nuevo.');
    }
  };

  return (
    <div>
      <h2>Panel de Cajero</h2>
      <button onClick={() => { localStorage.removeItem('token'); navigate('/'); }}>
        Cerrar Sesión
      </button>

      <h3>Registrar Pago</h3>
      <form onSubmit={handleSubmit}>
        <input type="text" name="nombre_cliente" value={formData.nombre_cliente} onChange={handleChange} placeholder="Nombre del Cliente" required />
        <input type="email" name="correo" value={formData.correo} onChange={handleChange} placeholder="Correo" required />
        <input type="text" name="telefono" value={formData.telefono} onChange={handleChange} placeholder="Teléfono" required />
        
        <select name="metodo_pago" value={formData.metodo_pago} onChange={handleChange}>
          <option value="efectivo">Efectivo</option>
          <option value="tarjeta">Tarjeta</option>
        </select>

        <input type="number" name="monto" value={formData.monto} onChange={handleChange} placeholder="Monto" required />
        
        {formData.metodo_pago === 'efectivo' && (
          <input type="number" name="monto_recibido" value={formData.monto_recibido} onChange={handleChange} placeholder="Monto Recibido" required />
        )}

        <button type="submit">Registrar Pago</button>
      </form>

      <h3>Historial de Pagos</h3>

      {loading ? (
        <p>Cargando pagos...</p>
      ) : error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Monto</th>
              <th>Método</th>
              <th>Cambio</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
  {pagos.map((pago) => {
    if (!pago.id) {
      console.warn("⚠️ Advertencia: Un pago no tiene un ID único:", pago);
      return null; // 🚨 Evita renderizar pagos sin ID
    }

    return (
      <tr key={pago.id}>
        <td>{pago.nombre_cliente}</td>
        <td>${pago.monto}</td>
        <td>{pago.metodo_pago}</td>
        <td>{pago.cambio !== null ? `$${pago.cambio}` : 'N/A'}</td>
        <td>{new Date(pago.fecha).toLocaleString()}</td>
      </tr>
    );
  })}
</tbody>

        </table>
      )}
    </div>
  );
};

export default CajeroDashboard;
