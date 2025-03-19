import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import log from '../utils/logger';
import '../assets/CajeroDashboard.css'; // Importamos los estilos
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';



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
        styledLog('info', '📥 Cargando historial de pagos...', styles.info);

        const token = localStorage.getItem('token');
        if (!token) throw new Error('No hay token de autenticación. Inicia sesión.');

        const response = await api.get<Pago[]>('/api/pagos', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        setPagos(response.data);
        styledLog('debug', '📊 Pagos obtenidos:', styles.debug, response.data);
      } catch (error) {
        styledLog('error', '❌ Error al obtener pagos:', styles.error, error);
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
  
    const dataToSend: Partial<typeof formData> = { ...formData };
  
    if (formData.metodo_pago === 'tarjeta') {
      delete dataToSend.monto_recibido;
    }
  
    styledLog('info', '📤 Enviando datos de pago:', styles.info, dataToSend);
  
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No hay token de autenticación.');
  
      const response = await api.post<Pago>('/api/pagos', dataToSend, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
  
      styledLog('info', '✅ Pago registrado correctamente:', styles.info, response.data);
  
      if (!response.data.id) {
        styledLog('warn', '⚠️ Advertencia: El pago registrado no tiene un ID único.', styles.warn, response.data);
        return;
      }
  
      setPagos((prevPagos) => {
        if (prevPagos.some(p => p.id === response.data.id)) {
          styledLog('warn', '⚠️ Pago duplicado detectado:', styles.warn, response.data);
          return prevPagos;
        }
        return [response.data, ...prevPagos];
      });
  
      setFormData({
        nombre_cliente: '',
        correo: '',
        telefono: '',
        metodo_pago: 'efectivo',
        monto: '',
        monto_recibido: ''
      });
  
    } catch (error: any) {
      styledLog('error', '❌ Error al registrar pago:', styles.error, error);
      const errorMessage = error.response?.data?.message || 'Error al registrar pago. Revisa los datos e inténtalo de nuevo.';
      setError(errorMessage);
    }
  };  

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Historial de Pagos', 14, 10);
  
    const tableColumn = ['Cliente', 'Monto', 'Método', 'Cambio', 'Fecha'];
    const tableRows: any[] = [];
  
    if (pagos.length === 0) {
      styledLog('warn', '⚠️ No hay pagos registrados para exportar.', styles.warn);
      alert('No hay pagos registrados para exportar.');
      return;
    }
  
    pagos.forEach((pago) => {
      const monto = Number(pago.monto); // Convertir a número
      const cambio = pago.cambio !== null ? Number(pago.cambio) : null;
  
      const pagoData = [
        pago.nombre_cliente,
        `$${isNaN(monto) ? '0.00' : monto.toFixed(2)}`,
        pago.metodo_pago.charAt(0).toUpperCase() + pago.metodo_pago.slice(1),
        cambio !== null ? `$${isNaN(cambio) ? '0.00' : cambio.toFixed(2)}` : 'N/A',
        new Date(pago.fecha).toLocaleString(),
      ];
      tableRows.push(pagoData);
    });
  
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
      styles: {
        fontSize: 10,
      },
      headStyles: {
        fillColor: [41, 128, 185], // Azul oscuro
        textColor: 255,
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [240, 240, 240], // Gris claro
      },
      margin: { top: 30 },
    });
  
    doc.save('historial_de_pagos.pdf');
  };

  

  return (
    <div className="cajero-container">
      <h2>Panel de Cajero</h2>

      {/* Botón de Cerrar Sesión */}
      <button className="logout-btn" onClick={() => { localStorage.removeItem('token'); navigate('/'); }}>
        
        Cerrar Sesión
      </button>


      {/* Botón de Descargar PDF */}
      <button className="pdf-btn" onClick={exportToPDF}>
        Descargar Historial en PDF
      </button>

      {/* Sección de Registrar Pago */}
      <div className="form-container">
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

          <button className="register-btn" type="submit">Registrar Pago</button>
        </form>
      </div>

      {/* Sección de Historial de Pagos */}
      <div className="table-container">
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
              {pagos.map((pago) => (
                pago.id ? (
                  <tr key={pago.id}>
                    <td>{pago.nombre_cliente}</td>
                    <td>${pago.monto}</td>
                    <td>{pago.metodo_pago}</td>
                    <td>{pago.cambio !== null ? `$${pago.cambio}` : 'N/A'}</td>
                    <td>{new Date(pago.fecha).toLocaleString()}</td>
                  </tr>
                ) : null
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default CajeroDashboard;

