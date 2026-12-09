import { useCallback, useEffect, useState } from 'react';
import Alerta from '../components/Alerta';
import { EstrelasLeitura } from '../components/Estrelas';
import CabecalhoPagina from '../components/layout/CabecalhoPagina';
import Indicador from '../components/layout/Indicador';
import useAlerta from '../hooks/useAlerta';
import { avaliacoesService } from '../services/avaliacoesService';
import { dataBR, horaDe } from '../utils/datas';
import { textoDoErro } from '../utils/erros';

export default function AvaliacoesAdmin() {
  const [nota, setNota] = useState(null); // null: todas
  const [dados, setDados] = useState(null);
  const { alerta, mostrar, limpar } = useAlerta();

  const carregar = useCallback(async () => {
    try {
      setDados(await avaliacoesService.historico(nota));
      limpar();
    } catch (erro) {
      mostrar(textoDoErro(erro));
    }
  }, [nota, limpar, mostrar]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const resumo = dados ? dados.resumo : null;
  const maior = resumo ? Math.max(1, ...resumo.porNota) : 1;

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Avaliações" subtitulo="O que os clientes acharam da visita." />
      <Alerta alerta={alerta} />

      {resumo && (
        <>
          <div className="indicadores">
            <Indicador icone="estrela" rotulo="Nota média" valor={resumo.total === 0 ? '–' : resumo.media.toFixed(1).replace('.', ',')} />
            <Indicador icone="reservas" rotulo="Avaliações" valor={resumo.total} />
            <Indicador icone="check" rotulo="Com 4 ou 5 estrelas" valor={resumo.porNota[3] + resumo.porNota[4]} tom="sucesso" />
          </div>

          <div className="cartao distribuicao" role="group" aria-label="Filtrar por nota">
            {[5, 4, 3, 2, 1].map((n) => (
              <button key={n} type="button" className="distribuicao-linha" aria-pressed={nota === n} onClick={() => setNota(nota === n ? null : n)}>
                <span className="distribuicao-nota">{n} ★</span>
                <span className="distribuicao-barra"><span style={{ width: `${(resumo.porNota[n - 1] / maior) * 100}%` }} /></span>
                <span className="distribuicao-qtd">{resumo.porNota[n - 1]}</span>
              </button>
            ))}
            {nota && <button className="botao pequeno" type="button" onClick={() => setNota(null)}>Mostrar todas</button>}
          </div>

          {dados.avaliacoes.length === 0 ? (
            <p className="vazio">{nota ? 'Nenhuma avaliação com essa nota.' : 'Ainda não há avaliações.'}</p>
          ) : (
            <div className="lista-avaliacoes">
              {dados.avaliacoes.map((a) => (
                <article key={a.id} className="cartao avaliacao">
                  <header>
                    <EstrelasLeitura valor={a.nota} />
                    <span className="muted">{dataBR(a.criadoEm)} às {horaDe(a.criadoEm)}</span>
                  </header>
                  {a.comentario ? <p>“{a.comentario}”</p> : <p className="muted">Sem comentário.</p>}
                  <footer className="muted">{a.clienteNome} · visita de {dataBR(a.reservaInicio)}</footer>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
