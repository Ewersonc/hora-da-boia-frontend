import { useCallback, useEffect, useRef, useState } from 'react';
import Alerta from '../Alerta';
import { cardapioService } from '../../services/cardapioService';
import { textoDoErro } from '../../utils/erros';
import CartaoProduto from './CartaoProduto';

function Grupo({ titulo, itens, vazio }) {
  return (
    <section className="cardapio-grupo" aria-label={titulo}>
      <h3>{titulo}</h3>
      {itens.length === 0 ? (
        <p className="muted">{vazio}</p>
      ) : (
        <div className="cardapio-grade">
          {itens.map((produto) => <CartaoProduto key={produto.id} produto={produto} />)}
        </div>
      )}
    </section>
  );
}

/** Painel do cardápio da Home. Os produtos vêm da API a cada abertura, então refletem o que o administrador alterou. */
export default function Cardapio({ aoFechar }) {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState(null);
  const painel = useRef(null);

  const carregar = useCallback(async () => {
    setErro(null);
    try {
      setDados(await cardapioService.listar());
    } catch (e) {
      setErro(textoDoErro(e));
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Ao abrir, leva o painel para a tela e o foco para ele; Esc fecha.
  useEffect(() => {
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    painel.current?.scrollIntoView({ behavior: reduzir ? 'auto' : 'smooth', block: 'start' });
    painel.current?.focus({ preventScroll: true });
    const aoTeclar = (e) => { if (e.key === 'Escape') aoFechar(); };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [aoFechar]);

  return (
    <section id="cardapio-painel" ref={painel} tabIndex={-1} className="cardapio" aria-labelledby="cardapio-titulo">
      <div className="cardapio-cab">
        <h2 id="cardapio-titulo">Cardápio</h2>
        <button className="cardapio-fechar" type="button" onClick={aoFechar} aria-label="Fechar cardápio">×</button>
      </div>

      {erro && (
        <div>
          <Alerta alerta={{ texto: erro, tipo: 'erro' }} />
          <button className="botao" type="button" onClick={carregar}>Tentar novamente</button>
        </div>
      )}

      {!dados && !erro && (
        <div className="cardapio-grade" aria-busy="true" aria-label="Carregando o cardápio">
          {[0, 1, 2, 3].map((i) => <div key={i} className="produto esqueleto" />)}
        </div>
      )}

      {dados && (
        <>
          <Grupo titulo="Pratos" itens={dados.pratos} vazio="Nenhum prato disponível no momento." />
          <Grupo titulo="Sobremesas" itens={dados.sobremesas} vazio="Nenhuma sobremesa disponível no momento." />
          <Grupo titulo="Bebidas" itens={dados.bebidas} vazio="Nenhuma bebida disponível no momento." />
        </>
      )}
    </section>
  );
}
