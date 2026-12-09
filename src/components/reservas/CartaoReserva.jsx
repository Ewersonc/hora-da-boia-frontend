import SeloStatus from '../SeloStatus';
import { EstrelasLeitura } from '../Estrelas';
import { descreverReserva } from '../../utils/datas';

export default function CartaoReserva({ reserva, futura, avaliacao, podeAvaliar, aoAlterar, aoCancelar, aoAvaliar }) {
  return (
    <article className="cartao reserva">
      <div>
        <h3>{descreverReserva(reserva)}</h3>
        <p>
          Código {reserva.codigo} · mesa {reserva.mesa} <SeloStatus status={reserva.status} />
        </p>
        {avaliacao && (
          <div className="avaliacao-feita">
            <EstrelasLeitura valor={avaliacao.nota} />
            {avaliacao.comentario && <p>“{avaliacao.comentario}”</p>}
          </div>
        )}
      </div>
      {futura && (
        <div className="acoes">
          <button className="botao pequeno" type="button" disabled={!reserva.podeAlterar} onClick={() => aoAlterar(reserva)}>
            Alterar
          </button>
          <button className="botao pequeno perigo" type="button" disabled={!reserva.podeCancelar} onClick={() => aoCancelar(reserva)}>
            Cancelar
          </button>
        </div>
      )}
      {podeAvaliar && !avaliacao && (
        <div className="acoes">
          <button className="botao pequeno principal" type="button" onClick={() => aoAvaliar(reserva)}>Avaliar visita</button>
        </div>
      )}
    </article>
  );
}
