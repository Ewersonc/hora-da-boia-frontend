import { Navigate } from 'react-router-dom';
import ClienteLayout from '../components/layout/ClienteLayout';
import PainelLayout from '../components/layout/PainelLayout';
import useAuth from '../hooks/useAuth';

/**
 * Exige sessão e perfil permitido. Equipe (atendente e administrador) ganha a sidebar; o cliente, o layout
 * da Home sem menu lateral. As permissões continuam sendo validadas no backend.
 */
export default function RotaProtegida({ perfis }) {
  const { sessao } = useAuth();
  if (!sessao) return <Navigate to="/entrar" replace />;
  if (!perfis.includes(sessao.perfil)) return <Navigate to="/" replace />;
  return sessao.perfil === 'CLIENTE' ? <ClienteLayout /> : <PainelLayout />;
}
