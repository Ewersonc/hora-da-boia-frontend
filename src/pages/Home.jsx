import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Cardapio from '../components/home/Cardapio';
import ModalAgendar from '../components/home/ModalAgendar';
import { destinoDoPerfil } from '../config/menus';
import useAuth from '../hooks/useAuth';

export default function Home() {
  const { sessao, sair } = useAuth();
  const navegar = useNavigate();
  const [cardapioAberto, setCardapioAberto] = useState(false);
  const [agendando, setAgendando] = useState(false);

  const ehCliente = sessao && sessao.perfil === 'CLIENTE';
  const ehEquipe = sessao && sessao.perfil !== 'CLIENTE';
  const fecharCardapio = useCallback(() => setCardapioAberto(false), []);

  // Cliente já identificado vai direto à reserva; a equipe usa a reserva de balcão; os demais se identificam.
  function agendar() {
    if (ehCliente) navegar('/reservar');
    else if (ehEquipe) navegar('/balcao');
    else setAgendando(true);
  }

  const botaoAgendar = (
    <button className="botao-hero primario" type="button" onClick={agendar}>
      {ehEquipe ? 'Reserva de balcão' : 'Agendar horário'}
    </button>
  );

  return (
    <div className="home">
      <header className="home-topo">
        <span className="home-marca">Hora da Boia</span>
        <nav aria-label="Principal">
          {ehCliente && <Link to="/minhas-reservas">Minhas reservas</Link>}
          {ehEquipe && <Link to={destinoDoPerfil(sessao.perfil)}>Painel</Link>}
          {sessao ? (
            <button type="button" onClick={sair}>Sair</button>
          ) : (
            <Link to="/entrar">Acesso</Link>
          )}
        </nav>
      </header>

      <main className="home-conteudo">
        <div className="home-titulo">
          <p className="eyebrow">Restaurante · Reservas online</p>
          <h1>Hora da Boia</h1>
          <p className="slogan">Boa comida, mesa reservada e a hora certa para aproveitar.</p>
        </div>

        <div className="home-botoes">
          <button
            className="botao-hero secundario" type="button"
            aria-expanded={cardapioAberto} aria-controls="cardapio-painel"
            onClick={() => setCardapioAberto((aberto) => !aberto)}
          >
            {cardapioAberto ? 'Fechar cardápio' : 'Cardápio'}
          </button>
          {!cardapioAberto && botaoAgendar}
        </div>

        {cardapioAberto && <Cardapio aoFechar={fecharCardapio} />}

        {/* Com o cardápio aberto, o botão desce para logo abaixo dele, no fluxo normal da página. */}
        {cardapioAberto && <div className="home-botoes">{botaoAgendar}</div>}
      </main>

      {agendando && <ModalAgendar aoFechar={() => setAgendando(false)} />}
    </div>
  );
}
