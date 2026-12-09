import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { MENUS, ROTULO_PERFIL } from '../../config/menus';
import useAuth from '../../hooks/useAuth';
import Icone from './Icones';

const CHAVE = 'hora-da-boia:sidebar-recolhida';

function lerPreferencia() {
  try {
    return window.localStorage.getItem(CHAVE) === '1';
  } catch {
    return false;
  }
}

/**
 * Estrutura dos painéis da equipe (administrador e atendente): sidebar fixa à esquerda, que recolhe no
 * computador e vira gaveta no celular. Os itens vêm de MENUS conforme o perfil da sessão.
 */
export default function PainelLayout() {
  const { sessao, sair } = useAuth();
  const { pathname } = useLocation();
  const [recolhida, setRecolhida] = useState(lerPreferencia);
  const [gavetaAberta, setGavetaAberta] = useState(false);
  const itens = MENUS[sessao.perfil];

  // Fecha a gaveta ao navegar e com Esc.
  useEffect(() => setGavetaAberta(false), [pathname]);
  useEffect(() => {
    if (!gavetaAberta) return undefined;
    const aoTeclar = (e) => { if (e.key === 'Escape') setGavetaAberta(false); };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [gavetaAberta]);

  function alternarRecolhida() {
    setRecolhida((atual) => {
      try {
        window.localStorage.setItem(CHAVE, atual ? '0' : '1');
      } catch {
        // sem armazenamento disponível: a preferência só vale nesta visita
      }
      return !atual;
    });
  }

  const grupos = [];
  itens.forEach((item) => {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.nome === item.grupo) ultimo.itens.push(item);
    else grupos.push({ nome: item.grupo, itens: [item] });
  });

  return (
    <div className={`painel${recolhida ? ' recolhida' : ''}${gavetaAberta ? ' gaveta-aberta' : ''}`}>
      <aside className="sidebar" id="menu-lateral" aria-label="Menu lateral">
        <div className="sidebar-topo">
          <Link className="sidebar-marca" to="/" title="Página inicial">
            <span className="sidebar-logo" aria-hidden="true">HB</span>
            <span className="rotulo">Hora da Boia</span>
          </Link>
          <button
            className="sidebar-recolher" type="button" onClick={alternarRecolhida}
            aria-expanded={!recolhida} aria-controls="menu-lateral"
            aria-label={recolhida ? 'Expandir menu lateral' : 'Recolher menu lateral'}
          >
            <Icone nome={recolhida ? 'expandir' : 'recolher'} />
          </button>
          <button className="sidebar-fechar" type="button" onClick={() => setGavetaAberta(false)} aria-label="Fechar menu">
            <Icone nome="fechar" />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Navegação do painel">
          {grupos.map((grupo) => (
            <div className="sidebar-grupo" key={grupo.nome}>
              {grupo.nome && <p className="sidebar-secao rotulo">{grupo.nome}</p>}
              {grupo.itens.map((item) => (
                <NavLink key={item.destino} to={item.destino} className="sidebar-item" title={item.texto}>
                  <Icone nome={item.icone} />
                  <span className="rotulo">{item.texto}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-rodape">
          <div className="sidebar-usuario" title={sessao.nome}>
            <span className="avatar" aria-hidden="true">{sessao.nome.trim().charAt(0).toUpperCase()}</span>
            <span className="rotulo">
              <strong>{sessao.nome}</strong>
              <small>{ROTULO_PERFIL[sessao.perfil]}</small>
            </span>
          </div>
          <Link className="sidebar-item" to="/" title="Ver página inicial">
            <Icone nome="inicio" />
            <span className="rotulo">Página inicial</span>
          </Link>
          <button className="sidebar-item" type="button" onClick={sair} title="Sair">
            <Icone nome="sair" />
            <span className="rotulo">Sair</span>
          </button>
        </div>
      </aside>

      {gavetaAberta && <div className="painel-fundo" onClick={() => setGavetaAberta(false)} aria-hidden="true" />}

      <div className="painel-corpo">
        <header className="painel-barra">
          <button
            className="painel-hamburguer" type="button" onClick={() => setGavetaAberta(true)}
            aria-expanded={gavetaAberta} aria-controls="menu-lateral" aria-label="Abrir menu"
          >
            <Icone nome="menu" />
          </button>
          <span className="painel-barra-marca">Hora da Boia</span>
        </header>
        <main className="painel-conteudo">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
