import { Link, NavLink, Outlet } from 'react-router-dom';
import { MENUS } from '../../config/menus';
import useAuth from '../../hooks/useAuth';
import Icone from './Icones';

/** Estrutura das páginas do cliente: mesma ambientação da Home, sem sidebar. */
export default function ClienteLayout() {
  const { sessao, sair } = useAuth();
  return (
    <div className="home cliente">
      <header className="home-topo">
        <Link className="home-marca" to="/">Hora da Boia</Link>
        <nav aria-label="Principal">
          {MENUS.CLIENTE.map((item) => (
            <NavLink key={item.destino} to={item.destino}>
              <Icone nome={item.icone} tamanho={18} />
              {item.texto}
            </NavLink>
          ))}
          <button type="button" onClick={sair}>
            <Icone nome="sair" tamanho={18} />
            Sair
          </button>
        </nav>
      </header>
      <p className="cliente-saudacao">Olá, {sessao.nome}</p>
      <Outlet />
    </div>
  );
}
