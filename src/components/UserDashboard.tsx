import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import styled from 'styled-components';
import backgroundImage from '../assets/gym6.jpg'; // Asegúrate de que la ruta sea correcta
import log from '../utils/logger';


const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB límite

type TipoReporte = 'instalaciones' | 'situaciones' | 'trabajadores';

type ReporteState = Record<TipoReporte, {
  descripcion: string;
  ubicacion: string;
  prioridad: 'Alta' | 'Media' | 'Baja';
  evidencia?: File | null;
}>;

const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState<{ [key in TipoReporte]: boolean }>({
    instalaciones: false,
    situaciones: false,
    trabajadores: false,
  });

  const [reportes, setReportes] = useState<ReporteState>({
    instalaciones: { descripcion: '', ubicacion: '', prioridad: 'Media', evidencia: null },
    situaciones: { descripcion: '', ubicacion: '', prioridad: 'Media', evidencia: null },
    trabajadores: { descripcion: '', ubicacion: '', prioridad: 'Media', evidencia: null },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>, tipo: TipoReporte) => {
    const { name, value } = e.target;
    setReportes((prev) => ({
      ...prev,
      [tipo]: { ...prev[tipo], [name]: value },
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, tipo: TipoReporte) => {
    const file = e.target.files?.[0] || null;
    if (file && !['image/png', 'image/jpeg', 'video/mp4'].includes(file.type)) {
      alert("Solo se permiten PNG, JPG y MP4.");
      return;
    }
    if (file && file.size > MAX_FILE_SIZE) {
      alert("El archivo supera los 5MB.");
      return;
    }
    setReportes((prev) => ({
      ...prev,
      [tipo]: { ...prev[tipo], evidencia: file },
    }));
  };

  const handleSubmit = async (tipo: TipoReporte) => {
    if (!reportes[tipo].descripcion.trim() || !reportes[tipo].ubicacion.trim()) {
      log.warn("Intento de envío con campos vacíos.");
      alert("Completa todos los campos.");
      return;
    }
    try {
      const formData = new FormData();
      formData.append('descripcion', reportes[tipo].descripcion);
      formData.append('ubicacion', reportes[tipo].ubicacion);
      formData.append('prioridad', reportes[tipo].prioridad);
      if (reportes[tipo].evidencia) {
        formData.append('evidencia', reportes[tipo].evidencia, reportes[tipo].evidencia.name);
      }
      const token = localStorage.getItem('token');
      await api.post(`/api/reportes/${tipo}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data', 'Authorization': `Bearer ${token}` },
      });
      alert(`Reporte de ${tipo} enviado con éxito`);
      setReportes((prev) => ({
        ...prev,
        [tipo]: { descripcion: '', ubicacion: '', prioridad: 'Media', evidencia: null },
      }));
      setModalOpen((prev) => ({ ...prev, [tipo]: false })); // Cerrar modal tras enviar
    } catch (error) {
        log.error('Error al enviar el reporte:', error);
        alert('Error al enviar el reporte.');
      }
    
  };

  return (
    <Container>
      <NavBar>
        <NavButton onClick={() => setModalOpen((prev) => ({ ...prev, instalaciones: true }))}>Reportar Instalaciones</NavButton>
        <NavButton onClick={() => setModalOpen((prev) => ({ ...prev, situaciones: true }))}>Reportar Situaciones</NavButton>
        <NavButton onClick={() => setModalOpen((prev) => ({ ...prev, trabajadores: true }))}>Reportar Trabajadores</NavButton>
        <LogoutButton onClick={() => {
          localStorage.removeItem('token');
          localStorage.removeItem('role');
          navigate('/');
        }}>Cerrar Sesión</LogoutButton>
      </NavBar>

      <WelcomeText>Bienvenidos al Panel de Usuario</WelcomeText>

      {(['instalaciones', 'situaciones', 'trabajadores'] as TipoReporte[]).map((tipo) => (
        modalOpen[tipo] && (
          <ModalOverlay key={tipo}>
            <ModalContent>
              <CloseButton onClick={() => setModalOpen((prev) => ({ ...prev, [tipo]: false }))}>✖</CloseButton>
              <h2>Reportar {tipo.charAt(0).toUpperCase() + tipo.slice(1)}</h2>

              <Label>Ubicación:</Label>
              <Input type="text" name="ubicacion" value={reportes[tipo].ubicacion} onChange={(e) => handleChange(e, tipo)} required />

              <Label>Prioridad:</Label>
              <Select name="prioridad" value={reportes[tipo].prioridad} onChange={(e) => handleChange(e, tipo)}>
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </Select>

              <Label>Descripción:</Label>
              <TextArea name="descripcion" value={reportes[tipo].descripcion} onChange={(e) => handleChange(e, tipo)} required />

              <Label>Evidencia (Opcional):</Label>
              <FileInput type="file" accept="image/png, image/jpeg, video/mp4" onChange={(e) => handleFileChange(e, tipo)} />

              <SubmitButton onClick={() => handleSubmit(tipo)}>Enviar Reporte</SubmitButton>
            </ModalContent>
          </ModalOverlay>
        )
      ))}
    </Container>
  );
};

export default UserDashboard;

// 📌 Estilos con styled-components


const Container = styled.div`
  background: url(${backgroundImage}) no-repeat center center fixed;
  background-size: cover;
  width: 100vw;  /* Asegura que tome todo el ancho */
  height: 100vh; /* Asegura que tome toda la altura */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;


const NavBar = styled.div`
  background: rgba(0, 0, 0, 0.8); /* Fondo oscuro con transparencia */
  padding: 15px;
  display: flex;
  justify-content: center;
  gap: 15px;
  position: absolute; /* Fijar arriba */
  top: 10%; /* Ajustar altura */
  left: 50%;
  transform: translateX(-50%);
  border-radius: 10px;
  z-index: 10;
`;


const NavButton = styled.button`
  background: rgba(255, 165, 0, 0.9); /* Naranja fuerte */
  color: white;
  padding: 10px 15px;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.3s;
  
  &:hover {
    background: rgba(255, 140, 0, 1); /* Oscurecer al pasar el mouse */
  }
`;

const LogoutButton = styled(NavButton)`
  background: rgba(200, 50, 50, 0.9); /* Rojo oscuro */
  
  &:hover {
    background: rgba(180, 30, 30, 1);
  }
`;


const WelcomeText = styled.h1`
  font-size: 3rem; /* Aumentar tamaño */
  font-weight: bold;
  color: white;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.8); /* Sombra más fuerte */
  margin-top: 25vh; /* Empujar hacia abajo */
  text-align: center;
`;



const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000; /* Asegurar que el modal esté por encima */
`;


const ModalContent = styled.div`
  background: white;
  padding: 30px;
  border-radius: 10px;
  width: 90%;
  max-width: 500px;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;  /* Centrar elementos */
  gap: 15px;  /* Espaciado uniforme */
`;

const CloseButton = styled.button`
  position: absolute;
  top: 10px;
  right: 10px;
  font-size: 1rem; /* Reducir tamaño */
  background: none;
  border: none;
  cursor: pointer;
  color: #555; /* Color gris oscuro */
  padding: 5px;
  width: 25px;
  height: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%; /* Hacerlo redondo */
  transition: background 0.3s;

  &:hover {
    background: rgba(0, 0, 0, 0.1); /* Efecto hover */
  }
`;


const Label = styled.label`
  font-weight: bold;
`;

const Input = styled.input`
  width: 100%;
  padding: 10px;
`;

const Select = styled.select`
  width: 100%;
  padding: 10px;
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 10px;
`;

const FileInput = styled.input`
  width: 100%;
`;

const SubmitButton = styled.button`
background:rgb(69, 45, 8);
color: white;
padding: 12px;
width: 100%;
border: none;
border-radius: 5px;
font-size: 1rem;
font-weight: bold;
cursor: pointer;
transition: background 0.3s;
&:hover {
  background:rgb(174, 151, 76);
}
`;

