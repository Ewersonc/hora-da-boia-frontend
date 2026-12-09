import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

/** Restringe um grupo de rotas (já dentro do layout) a certos perfis. O backend valida a permissão de novo. */
export default function RequerPerfil({ perfis }) {
  const { sessao } = useAuth();
  return sessao && perfis.includes(sessao.perfil) ? <Outlet /> : <Navigate to="/" replace />;
}
