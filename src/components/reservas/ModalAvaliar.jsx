import { useState } from 'react';
import Alerta from '../Alerta';
import Modal from '../Modal';
import { EstrelasEntrada } from '../Estrelas';
import useAlerta from '../../hooks/useAlerta';
import { avaliacoesService } from '../../services/avaliacoesService';
import { descreverReserva } from '../../utils/datas';
import { textoDoErro } from '../../utils/erros';

/** Avaliação da visita: de 1 a 5 estrelas e um comentário curto opcional. */
export default function ModalAvaliar({ reserva, aoFechar, aoSalvar }) {
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState('');
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const { alerta, mostrar } = useAlerta();

  async function enviar(evento) {
    evento.preventDefault();
    if (nota < 1) {
      setErro('Escolha de 1 a 5 estrelas.');
      return;
    }
    setErro(null);
    setEnviando(true);
    try {
      aoSalvar(await avaliacoesService.avaliar({ reservaId: reserva.id, nota, comentario: comentario.trim() || null }));
    } catch (e) {
      mostrar(textoDoErro(e));
      setEnviando(false);
    }
  }

  return (
    <Modal aoFechar={aoFechar}>
      <h2>Como foi sua visita?</h2>
      <p className="muted">{descreverReserva(reserva)}</p>
      <Alerta alerta={alerta} />
      <form noValidate onSubmit={enviar}>
        <EstrelasEntrada valor={nota} aoMudar={setNota} />
        {erro && <span className="erro-campo">{erro}</span>}
        <div className="campo" style={{ marginTop: 12 }}>
          <label htmlFor="avaliacao-comentario">Comentário (opcional) · {comentario.length}/300</label>
          <textarea id="avaliacao-comentario" rows="3" maxLength="300" value={comentario}
            placeholder="Conte em poucas palavras o que achou" onChange={(e) => setComentario(e.target.value)} />
        </div>
        <div className="acoes">
          <button className="botao" type="button" onClick={aoFechar}>Agora não</button>
          <button className="botao principal" type="submit" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar avaliação'}</button>
        </div>
      </form>
    </Modal>
  );
}
