import { Navigate, Route, Routes } from 'react-router-dom';
import RequerPerfil from './routes/RequerPerfil';
import RotaProtegida from './routes/RotaProtegida';
import Agenda from './pages/Agenda';
import Atendentes from './pages/Atendentes';
import Balcao from './pages/Balcao';
import Configuracoes from './pages/Configuracoes';
import Historico from './pages/Historico';
import Home from './pages/Home';
import Login from './pages/Login';
import AvaliacoesAdmin from './pages/AvaliacoesAdmin';
import MapaMesas from './pages/MapaMesas';
import Mesas from './pages/Mesas';
import ProdutosAdmin from './pages/ProdutosAdmin';
import MinhasReservas from './pages/MinhasReservas';
import Reservar from './pages/Reservar';

const CLIENTE = ['CLIENTE'];
const EQUIPE = ['ATENDENTE', 'ADMINISTRADOR'];
const ADMIN = ['ADMINISTRADOR'];

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/entrar" element={<Login />} />

      <Route element={<RotaProtegida perfis={CLIENTE} />}>
        <Route path="/reservar" element={<Reservar />} />
        <Route path="/minhas-reservas" element={<MinhasReservas />} />
      </Route>

      {/* Equipe: um único layout com sidebar; as telas de gestão exigem o perfil de administrador. */}
      <Route element={<RotaProtegida perfis={EQUIPE} />}>
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/mapa-mesas" element={<MapaMesas />} />
        <Route path="/balcao" element={<Balcao />} />
        <Route element={<RequerPerfil perfis={ADMIN} />}>
          <Route path="/produtos" element={<ProdutosAdmin />} />
          <Route path="/mesas" element={<Mesas />} />
          <Route path="/configuracoes" element={<Configuracoes />} />
          <Route path="/atendentes" element={<Atendentes />} />
          <Route path="/avaliacoes" element={<AvaliacoesAdmin />} />
          <Route path="/historico" element={<Historico />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
