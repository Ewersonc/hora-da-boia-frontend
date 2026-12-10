import { useCallback, useEffect, useRef, useState } from 'react';
import Alerta from '../Alerta';
import { cardapioService } from '../../services/cardapioService';
import { textoDoErro } from '../../utils/erros';
import CartaoProduto from './CartaoProduto';

// A chave de cada aba é o nome do campo devolvido por GET /api/cardapio.
const ABAS = [
  { chave: 'pratos', rotulo: 'Pratos', vazio: 'Nenhum prato disponível no momento.' },
  { chave: 'bebidas', rotulo: 'Bebidas', vazio: 'Nenhuma bebida disponível no momento.' },
  { chave: 'sobremesas', rotulo: 'Sobremesas', vazio: 'Nenhuma sobremesa disponível no momento.' },
];

/** Painel do cardápio da Home. Os produtos vêm da API a cada abertura, então refletem o que o administrador alterou. */
export default function Cardapio({ aoFechar }) {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState(null);
  const [aba, setAba] = useState('pratos');
  const painel = useRef(null);
  const rolagem = useRef(null);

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

  function escolher(chave) {
    setAba(chave);
    if (rolagem.current) rolagem.current.scrollTop = 0; // cada aba começa do topo
  }

  // Setas esquerda e direita trocam de aba, como esperado em um grupo de abas.
  function aoTeclarNasAbas(evento) {
    if (evento.key !== 'ArrowRight' && evento.key !== 'ArrowLeft') return;
    const atual = ABAS.findIndex((a) => a.chave === aba);
    const passo = evento.key === 'ArrowRight' ? 1 : -1;
    const proxima = ABAS[(atual + passo + ABAS.length) % ABAS.length];
    escolher(proxima.chave);
    document.getElementById(`aba-${proxima.chave}`)?.focus();
  }

  const abaAtual = ABAS.find((a) => a.chave === aba);
  const itens = dados ? dados[aba] : [];

  return (
    <section id="cardapio-painel" ref={painel} tabIndex={-1} className="cardapio" aria-labelledby="cardapio-titulo">
      <div className="cardapio-cab">
        <h2 id="cardapio-titulo">Cardápio</h2>
        <button className="cardapio-fechar" type="button" onClick={aoFechar} aria-label="Fechar cardápio">×</button>
      </div>

      {dados && (
        <div className="cardapio-abas" role="tablist" aria-label="Categorias do cardápio" onKeyDown={aoTeclarNasAbas}>
          {ABAS.map((a) => (
            <button
              key={a.chave} id={`aba-${a.chave}`} type="button" role="tab" className="cardapio-aba"
              aria-selected={aba === a.chave} aria-controls="cardapio-lista" tabIndex={aba === a.chave ? 0 : -1}
              onClick={() => escolher(a.chave)}
            >
              {a.rotulo}<small>{dados[a.chave].length}</small>
            </button>
          ))}
        </div>
      )}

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
        <div
          id="cardapio-lista" ref={rolagem} className="cardapio-rolagem" role="tabpanel" tabIndex={0}
          aria-labelledby={`aba-${aba}`}
        >
          {itens.length === 0 ? (
            <p className="muted">{abaAtual.vazio}</p>
          ) : (
            <div className="cardapio-grade">
              {itens.map((produto) => <CartaoProduto key={produto.id} produto={produto} />)}
            </div>
          )}
        </div>
      )}
    </section>
  );
}