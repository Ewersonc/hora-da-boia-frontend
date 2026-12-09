import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alerta from '../Alerta';
import Modal from '../Modal';
import useAlerta from '../../hooks/useAlerta';
import useAuth from '../../hooks/useAuth';
import { authService } from '../../services/authService';
import { textoDoErro } from '../../utils/erros';
import { mascararTelefone, telefoneValido } from '../../utils/telefone';

/**
 * Primeira etapa do agendamento: identifica o cliente por nome e telefone (o backend reaproveita o
 * cadastro do telefone ou cria um novo) e segue para a escolha de data, horário e mesa.
 */
export default function ModalAgendar({ aoFechar }) {
  const { entrar } = useAuth();
  const navegar = useNavigate();
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [pedeLogin, setPedeLogin] = useState(false);
  const { alerta, mostrar, limpar } = useAlerta();

  function validar() {
    const novos = {};
    if (nome.trim().length < 2) novos.nome = 'Informe seu nome (mínimo de 2 letras).';
    if (!telefone) novos.telefone = 'Informe seu telefone com DDD.';
    else if (!telefoneValido(telefone)) novos.telefone = 'Telefone inválido. Exemplo: (83) 99999-0000.';
    return novos;
  }

  async function enviar(evento) {
    evento.preventDefault();
    limpar();
    setPedeLogin(false);
    const novos = validar();
    setErros(novos);
    if (Object.keys(novos).length > 0) return;

    setEnviando(true);
    try {
      const resposta = await authService.identificar({ nome: nome.trim(), telefone });
      entrar({ token: resposta.token, nome: resposta.nome, perfil: resposta.perfil, usuarioId: resposta.usuarioId });
      navegar('/reservar', { replace: true, state: { boasVindas: resposta.nome } });
    } catch (erro) {
      setErros(erro.campos || {});
      setPedeLogin(erro.status === 409);
      mostrar(textoDoErro(erro));
      setEnviando(false);
    }
  }

  return (
    <Modal aoFechar={aoFechar}>
      <h2>Agendar horário</h2>
      <p className="muted">Primeiro, nos diga quem você é. Depois você escolhe data, horário e número de pessoas.</p>
      <Alerta alerta={alerta} />
      {pedeLogin && <p><Link to="/entrar">Entrar com e-mail e senha</Link></p>}

      <form noValidate onSubmit={enviar}>
        <div className="campo">
          <label htmlFor="agendar-nome">Nome</label>
          <input
            id="agendar-nome" type="text" maxLength="100" autoComplete="name" required
            aria-invalid={erros.nome ? 'true' : undefined} aria-describedby={erros.nome ? 'agendar-nome-erro' : undefined}
            value={nome} onChange={(e) => setNome(e.target.value)}
          />
          {erros.nome && <span id="agendar-nome-erro" className="erro-campo">{erros.nome}</span>}
        </div>
        <div className="campo">
          <label htmlFor="agendar-telefone">Telefone (WhatsApp)</label>
          <input
            id="agendar-telefone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="(83) 99999-0000" required
            aria-invalid={erros.telefone ? 'true' : undefined} aria-describedby={erros.telefone ? 'agendar-telefone-erro' : undefined}
            value={telefone} onChange={(e) => setTelefone(mascararTelefone(e.target.value))}
          />
          {erros.telefone && <span id="agendar-telefone-erro" className="erro-campo">{erros.telefone}</span>}
        </div>
        <div className="acoes">
          <button className="botao" type="button" onClick={aoFechar}>Cancelar</button>
          <button className="botao principal" type="submit" disabled={enviando}>{enviando ? 'Verificando…' : 'Continuar'}</button>
        </div>
      </form>
    </Modal>
  );
}
