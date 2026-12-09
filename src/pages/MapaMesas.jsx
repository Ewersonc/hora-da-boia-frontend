import { useCallback, useEffect, useState } from 'react';
import Alerta from '../components/Alerta';
import ModalConfirmar from '../components/ModalConfirmar';
import CabecalhoPagina from '../components/layout/CabecalhoPagina';
import Icone from '../components/layout/Icones';
import Indicador from '../components/layout/Indicador';
import useAlerta from '../hooks/useAlerta';
import { mapaService } from '../services/mapaService';
import { reservasService } from '../services/reservasService';
import { dataBR, horaDe, hojeISO } from '../utils/datas';
import { textoDoErro } from '../utils/erros';

const ROTULO = { LIVRE: 'Livre', RESERVADA: 'Reservada', OCUPADA: 'Ocupada' };

function horaAtual() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Detalhe curto dentro do cartão da mesa. */
function resumoDaMesa(mesa) {
  if (mesa.atual) return `${mesa.atual.clienteNome} · ${horaDe(mesa.atual.inicio)} às ${horaDe(mesa.atual.fim)}`;
  if (mesa.proxima) return `Próxima: ${horaDe(mesa.proxima.inicio)} · ${mesa.proxima.clienteNome}`;
  return 'Sem reservas a seguir hoje';
}

export default function MapaMesas() {
  const [agora, setAgora] = useState(true); // true: momento atual, atualizado sozinho
  const [data, setData] = useState(hojeISO());
  const [hora, setHora] = useState(horaAtual());
  const [mapa, setMapa] = useState(null);
  const [selecionadaId, setSelecionadaId] = useState(null);
  const [cancelando, setCancelando] = useState(false);
  const { alerta, mostrar, limpar } = useAlerta();

  const momento = agora ? undefined : `${data}T${hora || '00:00'}:00`;

  const carregar = useCallback(async () => {
    try {
      setMapa(await mapaService.buscar(momento));
      limpar();
    } catch (erro) {
      mostrar(textoDoErro(erro));
    }
  }, [momento, limpar, mostrar]);

  useEffect(() => {
    carregar();
    if (!agora) return undefined;
    const intervalo = setInterval(carregar, 30000);
    return () => clearInterval(intervalo);
  }, [carregar, agora]);

  const selecionada = mapa ? mapa.mesas.find((m) => m.id === selecionadaId) : null;

  async function mudarStatus(status) {
    try {
      await reservasService.mudarStatus(selecionada.atual.id, status);
      await carregar();
    } catch (erro) {
      mostrar(textoDoErro(erro));
    }
  }

  async function cancelar() {
    setCancelando(false);
    await mudarStatus('CANCELADA');
  }

  return (
    <div className="pagina">
      <CabecalhoPagina
        titulo="Mapa de mesas"
        subtitulo={mapa ? `Situação em ${dataBR(mapa.momento)} às ${horaDe(mapa.momento)}${agora ? ' (atualiza sozinho)' : ''}` : 'Carregando…'}
      />

      <div className="barra-filtros cartao">
        <div className="abas sem-margem">
          <button className="botao" type="button" aria-pressed={agora} onClick={() => setAgora(true)}>Agora</button>
          <button className="botao" type="button" aria-pressed={!agora} onClick={() => { setHora(horaAtual()); setAgora(false); }}>Outro horário</button>
        </div>
        {!agora && (
          <>
            <div className="campo">
              <label htmlFor="mapa-data">Data</label>
              <input id="mapa-data" type="date" value={data} onChange={(e) => setData(e.target.value)} />
            </div>
            <div className="campo">
              <label htmlFor="mapa-hora">Hora</label>
              <input id="mapa-hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} />
            </div>
          </>
        )}
      </div>

      <Alerta alerta={alerta} />

      {mapa && (
        <>
          <div className="indicadores">
            <Indicador icone="check" rotulo="Livres" valor={mapa.livres} tom="sucesso" />
            <Indicador icone="relogio" rotulo="Reservadas" valor={mapa.reservadas} tom="aviso" />
            <Indicador icone="pessoas" rotulo="Ocupadas" valor={mapa.ocupadas} tom="perigo" />
          </div>

          {mapa.mesas.length === 0 ? (
            <p className="vazio">Nenhuma mesa ativa. Cadastre mesas em Mesas.</p>
          ) : (
            <div className="mapa-grade">
              {mapa.mesas.map((mesa) => (
                <button
                  key={mesa.id} type="button" className={`mesa-cartao ${mesa.situacao.toLowerCase()}`}
                  aria-pressed={mesa.id === selecionadaId} onClick={() => setSelecionadaId(mesa.id === selecionadaId ? null : mesa.id)}
                >
                  <span className="mesa-topo">
                    <strong>{mesa.identificacao}</strong>
                    <span className="mesa-lugares"><Icone nome="pessoas" tamanho={14} /> {mesa.capacidade}</span>
                  </span>
                  <span className="mesa-situacao"><span className="mesa-ponto" aria-hidden="true" />{ROTULO[mesa.situacao]}</span>
                  <span className="mesa-resumo">{resumoDaMesa(mesa)}</span>
                </button>
              ))}
            </div>
          )}

          <ul className="legenda" aria-label="Legenda do mapa">
            <li><span className="ponto mapa livre" /> Livre</li>
            <li><span className="ponto mapa reservada" /> Reservada (aguardando o cliente)</li>
            <li><span className="ponto mapa ocupada" /> Ocupada (cliente presente)</li>
          </ul>

          {selecionada && (
            <div className="cartao mesa-detalhe">
              <h2 className="sem-margem-topo">Mesa {selecionada.identificacao} · {selecionada.capacidade} lugares</h2>
              {selecionada.atual ? (
                <>
                  <p>
                    <strong>{selecionada.atual.clienteNome}</strong> · {selecionada.atual.numeroPessoas} pessoa(s) ·{' '}
                    {horaDe(selecionada.atual.inicio)} às {horaDe(selecionada.atual.fim)} · código {selecionada.atual.codigo}
                  </p>
                  <p className="muted">{selecionada.atual.clienteTelefone}</p>
                  {selecionada.situacao === 'RESERVADA' && (
                    <div className="acoes">
                      <button className="botao principal" type="button" onClick={() => mudarStatus('COMPARECEU')}>Cliente chegou</button>
                      <button className="botao" type="button" onClick={() => mudarStatus('NAO_COMPARECEU')}>Não compareceu</button>
                      <button className="botao perigo" type="button" onClick={() => setCancelando(true)}>Cancelar reserva</button>
                    </div>
                  )}
                </>
              ) : (
                <p className="muted">Mesa livre neste horário.</p>
              )}
              {selecionada.proxima && selecionada.atual !== selecionada.proxima && (
                <p className="muted">Próxima reserva: {horaDe(selecionada.proxima.inicio)} · {selecionada.proxima.clienteNome} · {selecionada.proxima.numeroPessoas} pessoa(s)</p>
              )}
            </div>
          )}
        </>
      )}

      {cancelando && selecionada && selecionada.atual && (
        <ModalConfirmar
          titulo="Cancelar reserva"
          mensagem={`Cancelar a reserva de ${selecionada.atual.clienteNome} na mesa ${selecionada.identificacao}? A mesa será liberada.`}
          textoConfirmar="Cancelar reserva"
          aoConfirmar={cancelar}
          aoFechar={() => setCancelando(false)}
        />
      )}
    </div>
  );
}
