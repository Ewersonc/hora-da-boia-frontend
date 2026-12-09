import { useState } from 'react';
import Modal from './Modal';

/** Janela de confirmação para ações sem volta (ex.: excluir). aoConfirmar pode ser assíncrona. */
export default function ModalConfirmar({ titulo, mensagem, textoConfirmar = 'Confirmar', aoConfirmar, aoFechar }) {
  const [enviando, setEnviando] = useState(false);

  async function confirmar() {
    setEnviando(true);
    try {
      await aoConfirmar();
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal aoFechar={aoFechar}>
      <h2>{titulo}</h2>
      <p>{mensagem}</p>
      <div className="acoes">
        <button className="botao" type="button" autoFocus onClick={aoFechar}>Cancelar</button>
        <button className="botao perigo" type="button" disabled={enviando} onClick={confirmar}>{textoConfirmar}</button>
      </div>
    </Modal>
  );
}
