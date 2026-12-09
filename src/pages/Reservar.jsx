import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Alerta from '../components/Alerta';
import FichasHorario from '../components/FichasHorario';
import Icone from '../components/layout/Icones';
import useAlerta from '../hooks/useAlerta';
import { disponibilidadeService } from '../services/disponibilidadeService';
import { reservasService } from '../services/reservasService';
import { dataBR, descreverReserva, hojeISO, somarDias } from '../utils/datas';
import { textoDoErro } from '../utils/erros';

const MAX_PESSOAS = 50;
const ETAPAS = ['Data e pessoas', 'Horário', 'Confirmar'];

function somarMinutos(hora, minutos) {
  const [h, m] = hora.split(':').map(Number);
  const total = h * 60 + m + minutos;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function descreverDuracao(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`;
}

export default function Reservar() {
  const [data, setData] = useState(somarDias(hojeISO(), 1));
  const [pessoas, setPessoas] = useState(2);
  const [disp, setDisp] = useState(null); // resposta da API; null: ainda sem consulta válida
  const [carregando, setCarregando] = useState(false);
  const [hora, setHora] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [reserva, setReserva] = useState(null);
  const { alerta, mostrar, limpar } = useAlerta();
  const { state } = useLocation();

  const hoje = hojeISO();
  const dataValida = Boolean(data) && data >= hoje && data <= somarDias(hoje, 30);

  const buscar = useCallback(async () => {
    setCarregando(true);
    try {
      const resposta = await disponibilidadeService.buscar(data, pessoas);
      setDisp(resposta);
      limpar();
      if (resposta.horarios.length === 0) mostrar('Não há horários disponíveis para esta data. Tente outra data.', 'info');
      return resposta;
    } catch (erro) {
      setDisp(null);
      mostrar(textoDoErro(erro));
      return null;
    } finally {
      setCarregando(false);
    }
  }, [data, pessoas, limpar, mostrar]);

  // Consulta sozinha ao mudar data ou pessoas (com pequena espera para não consultar a cada clique).
  useEffect(() => {
    setHora(null);
    if (!dataValida) {
      setDisp(null);
      return undefined;
    }
    const espera = setTimeout(buscar, 300);
    return () => clearTimeout(espera);
  }, [dataValida, buscar]);

  async function confirmar() {
    setEnviando(true);
    try {
      setReserva(await reservasService.criar({ data, hora, pessoas: Number(pessoas) }));
      limpar();
    } catch (erro) {
      // 409: o horário acabou de ser ocupado; atualiza as opções e avisa.
      if (erro.status === 409) {
        setHora(null);
        await buscar();
      }
      mostrar(textoDoErro(erro));
    } finally {
      setEnviando(false);
    }
  }

  function novaReserva() {
    setReserva(null);
    setHora(null);
    buscar();
  }

  const etapa = reserva ? 3 : hora ? 3 : disp ? 2 : 1;
  const erroData = !dataValida ? `Escolha uma data entre hoje e ${dataBR(somarDias(hoje, 30))}.` : null;

  return (
    <main className="reserva-pagina">
      <div className="reserva-titulo">
        <h1>Nova reserva</h1>
        {/* Vindo do botão "Agendar horário" da Home, confirma a identificação. */}
        <p>{state && state.boasVindas ? `Olá, ${state.boasVindas}! ` : ''}Escolha o dia, o número de pessoas e o horário. Confirmação na hora.</p>
      </div>

      {!reserva && (
        <ol className="etapas" aria-label="Etapas da reserva">
          {ETAPAS.map((nome, i) => (
            <li key={nome} className={etapa > i + 1 ? 'feita' : etapa === i + 1 ? 'atual' : ''} aria-current={etapa === i + 1 ? 'step' : undefined}>
              <span className="etapa-numero">{etapa > i + 1 ? <Icone nome="check" tamanho={16} /> : i + 1}</span>
              <span className="etapa-nome">{nome}</span>
            </li>
          ))}
        </ol>
      )}

      <Alerta alerta={alerta} />

      {reserva ? (
        <section className="cartao reserva-sucesso" aria-live="polite">
          <span className="selo-sucesso"><Icone nome="check" tamanho={34} /></span>
          <h2>Reserva confirmada!</h2>
          <p className="muted">Guarde o código da sua reserva:</p>
          <p className="codigo codigo-grande">{reserva.codigo}</p>
          <p>{descreverReserva(reserva)} · mesa {reserva.mesa}</p>
          <p className="muted">Você pode alterar ou cancelar em <Link to="/minhas-reservas">Minhas reservas</Link>.</p>
          <button className="botao principal" type="button" onClick={novaReserva}>Fazer outra reserva</button>
        </section>
      ) : (
        <>
          <section className="cartao passo" aria-labelledby="passo-quando">
            <h2 id="passo-quando"><span className="passo-numero">1</span> Quando e quantas pessoas?</h2>
            <div className="campo">
              <label htmlFor="data">Data</label>
              <div className="atalhos">
                <button type="button" className="atalho" aria-pressed={data === hoje} onClick={() => setData(hoje)}>Hoje</button>
                <button type="button" className="atalho" aria-pressed={data === somarDias(hoje, 1)} onClick={() => setData(somarDias(hoje, 1))}>Amanhã</button>
                <input
                  id="data" type="date" required min={hoje} max={somarDias(hoje, 30)} value={data}
                  aria-invalid={erroData ? 'true' : undefined} aria-describedby={erroData ? 'erro-data' : undefined}
                  onChange={(e) => setData(e.target.value)}
                />
              </div>
              {erroData && <span id="erro-data" className="erro-campo">{erroData}</span>}
            </div>
            <div className="campo">
              <span id="rotulo-pessoas" className="rotulo-campo">Pessoas</span>
              <div className="seletor-numero" role="group" aria-labelledby="rotulo-pessoas">
                <button type="button" aria-label="Menos uma pessoa" disabled={pessoas <= 1} onClick={() => setPessoas((p) => Math.max(1, p - 1))}>−</button>
                <output aria-live="polite"><Icone nome="pessoas" tamanho={18} /> {pessoas}</output>
                <button type="button" aria-label="Mais uma pessoa" disabled={pessoas >= MAX_PESSOAS} onClick={() => setPessoas((p) => Math.min(MAX_PESSOAS, p + 1))}>+</button>
              </div>
            </div>
          </section>

          {dataValida && (
            <section className="cartao passo" aria-labelledby="passo-horario" aria-busy={carregando}>
              <h2 id="passo-horario"><span className="passo-numero">2</span> Escolha o horário</h2>
              {carregando && !disp && <p className="muted">Buscando horários…</p>}
              {disp && (
                <>
                  <FichasHorario horarios={disp.horarios} indisponiveis={disp.indisponiveis} escolhido={hora} aoEscolher={setHora} />
                  <ul className="legenda" aria-label="Legenda">
                    <li><span className="ponto livre" /> Disponível</li>
                    <li><span className="ponto escolhido" /> Selecionado</li>
                    <li><span className="ponto indisponivel" /> Indisponível</li>
                  </ul>
                </>
              )}
            </section>
          )}

          {hora && (
            <section className="cartao passo resumo" aria-labelledby="passo-confirmar">
              <h2 id="passo-confirmar"><span className="passo-numero">3</span> Confirme sua reserva</h2>
              <dl className="resumo-lista">
                <div><dt>Data</dt><dd>{dataBR(data)}</dd></div>
                <div><dt>Horário</dt><dd>{hora}</dd></div>
                <div><dt>Pessoas</dt><dd>{pessoas}</dd></div>
                <div><dt>Permanência</dt><dd>até {somarMinutos(hora, disp.duracaoMinutos)} ({descreverDuracao(disp.duracaoMinutos)})</dd></div>
              </dl>
              <button className="botao principal grande" type="button" disabled={enviando} onClick={confirmar}>
                {enviando ? 'Confirmando…' : 'Confirmar reserva'}
              </button>
            </section>
          )}
        </>
      )}
    </main>
  );
}
