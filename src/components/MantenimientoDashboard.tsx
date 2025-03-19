
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import log from '../utils/logger';
import '../assets/MantenimientoDashboard.css';

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, 
  PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line
} from 'recharts';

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
interface Reporte {
  id: number;
  descripcion: string;
  ubicacion: string;
  prioridad: 'Alta' | 'Media' | 'Baja';
  evidencia?: string | null;
  fecha: string;
}

const MantenimientoDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchReportes = async () => {
      styledLog('info', '📥 Cargando reportes de instalaciones...', styles.info);

      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No hay token de autenticación. Inicia sesión.');

        const response = await api.get<Reporte[]>('/api/reportes/instalaciones', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        setReportes(response.data);
        styledLog('debug', '📊 Reportes obtenidos:', styles.debug, response.data);

      } catch (error) {
        styledLog('error', '❌ Error al obtener reportes:', styles.error, error);
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError('Error desconocido al cargar los reportes.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchReportes();
  }, []);

  const openModal = (imageUrl: string) => {
    styledLog('info', `🔍 Abriendo imagen de evidencia: ${imageUrl}`, styles.info);
    setSelectedImage(imageUrl);
    setModalOpen(true);
  };

  const closeModal = () => {
    styledLog('info', '❌ Cerrando modal de evidencia', styles.info);
    setModalOpen(false);
    setSelectedImage(null);
  };

  // 📊 Datos para las gráficas
  const prioridadData = [
    { name: 'Alta', cantidad: reportes.filter(r => r.prioridad === 'Alta').length },
    { name: 'Media', cantidad: reportes.filter(r => r.prioridad === 'Media').length },
    { name: 'Baja', cantidad: reportes.filter(r => r.prioridad === 'Baja').length },
  ];

  const ubicacionData = Object.entries(
    reportes.reduce((acc, reporte) => {
      acc[reporte.ubicacion] = (acc[reporte.ubicacion] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([ubicacion, cantidad]) => ({ name: ubicacion, cantidad }));

  const tendenciaData = reportes.map((r) => ({
    fecha: new Date(r.fecha).toLocaleDateString(),
    cantidad: 1
  })).reduce((acc, curr) => {
    const existing = acc.find(d => d.fecha === curr.fecha);
    if (existing) existing.cantidad += 1;
    else acc.push(curr);
    return acc;
  }, [] as { fecha: string, cantidad: number }[]);

  return (
    
    <div className="mantenimiento-container">
      <h2>Panel de Mantenimiento</h2>
      <p>Bienvenido al panel de mantenimiento. Aquí puedes ver estadísticas y reportes.</p>

      <button className="cerrar-sesion" onClick={() => { localStorage.removeItem('token'); navigate('/'); }}>
      Cerrar Sesión
    </button>

      {loading ? <p>Cargando datos...</p> : error ? <p style={{ color: 'red' }}>{error}</p> : (
        <>
          {/* 📊 Gráfico de Barras - Reportes por Prioridad */}
          <h3>Reportes por Prioridad</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={prioridadData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="cantidad" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>

          {/* 🏢 Gráfico de Pastel - Reportes por Ubicación */}
          <h3>Reportes por Ubicación</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={ubicacionData} dataKey="cantidad" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#82ca9d">
                {ubicacionData.map((_, index) => <Cell key={index} fill={['#8884d8', '#82ca9d', '#ffc658'][index % 3]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>

          {/* 📈 Gráfico de Línea - Tendencia de Reportes */}
          <h3>Tendencia de Reportes en el Tiempo</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={tendenciaData}>
              <XAxis dataKey="fecha" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="cantidad" stroke="#ff7300" />
            </LineChart>
          </ResponsiveContainer>

          {/* 📋 Tabla de reportes */}
          <h3>Lista de Reportes</h3>
          <table border={1} style={{ width: '100%', marginTop: '20px', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Descripción</th>
                <th>Ubicación</th>
                <th>Prioridad</th>
                <th>Evidencia</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {reportes.length > 0 ? (
                reportes.map((reporte) => (
                  <tr key={reporte.id}>
                    <td>{reporte.id}</td>
                    <td>{reporte.descripcion}</td>
                    <td>{reporte.ubicacion}</td>
                    <td style={{ color: reporte.prioridad === 'Alta' ? 'red' : reporte.prioridad === 'Media' ? 'orange' : 'green' }}>
                      {reporte.prioridad}
                    </td>
                    <td>
 {reporte.evidencia ? (
    <button onClick={() => openModal(`http://localhost:3000/uploads/${encodeURIComponent(reporte.evidencia || '')}`)}>
      Ver evidencia
    </button>
  ) : (
    'No adjunta'
  )}
</td>

                    <td>{new Date(reporte.fecha).toLocaleString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center' }}>No hay reportes disponibles</td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      )}

      {/* ✅ Modal para ver la imagen */}
      {modalOpen && selectedImage && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center'
        }} onClick={closeModal}>
          <div style={{ position: 'relative', padding: '20px', backgroundColor: '#fff', borderRadius: '10px' }}>
            <button onClick={closeModal} style={{ position: 'absolute', top: '10px', right: '10px', background: 'red', color: 'white', border: 'none', padding: '5px', cursor: 'pointer' }}>
              X
            </button>
            <img src={selectedImage} alt="Evidencia" style={{ maxWidth: '90vw', maxHeight: '80vh' }} />
          </div>
        </div>
      )}
    </div>
  );
};

export default MantenimientoDashboard;
