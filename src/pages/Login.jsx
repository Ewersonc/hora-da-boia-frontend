import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Alerta from '../components/Alerta';
import { destinoDoPerfil } from '../config/menus';
import useAlerta from '../hooks/useAlerta';
import useAuth from '../hooks/useAuth';
import { authService } from '../services/authService';
import { textoDoErro } from '../utils/erros';

/**
 * Acesso com e-mail e senha: equipe (atendente e administrador) e clientes que já têm conta com senha.
 * Quem só quer reservar usa o botão "Agendar horário" da página inicial, sem senha.
 */
export default function Login() {
  const { sessao, entrar } = useAuth();
  const navegar = useNavigate();
  const [form, setForm] = useState({ email: '', senha: '' });
  const { alerta, mostrar } = useAlerta();

  if (sessao && sessao.perfil) return <Navigate to={destinoDoPerfil(sessao.perfil)} replace />;

  async function enviar(evento) {
    evento.preventDefault();
    try {
      const resposta = await authService.login(form);
      entrar({ token: resposta.token, nome: resposta.nome, perfil: resposta.perfil, usuarioId: resposta.usuarioId });
      navegar(destinoDoPerfil(resposta.perfil), { replace: true });
    } catch (erro) {
      mostrar(textoDoErro(erro));
    }
  }

  const alterar = (e) => setForm((anterior) => ({ ...anterior, [e.target.name]: e.target.value }));

  return (
    <div className="home cliente">
      <header className="home-topo"><Link className="home-marca" to="/">Hora da Boia</Link></header>
      <main className="reserva-pagina">
        <div className="reserva-titulo"><h1>Acesso</h1></div>
        <p className="muted" style={{ textAlign: 'center' }}>Para a equipe do restaurante e para clientes com conta de e-mail e senha.</p>
        <Alerta alerta={alerta} />
        <form className="cartao" noValidate onSubmit={enviar}>
          <div className="campo">
            <label htmlFor="entrar-email">E-mail</label>
            <input id="entrar-email" name="email" type="email" autoComplete="username" required value={form.email} onChange={alterar} />
          </div>
          <div className="campo">
            <label htmlFor="entrar-senha">Senha</label>
            <input id="entrar-senha" name="senha" type="password" autoComplete="current-password" required value={form.senha} onChange={alterar} />
          </div>
          <button className="botao principal" type="submit">Entrar</button>
        </form>
        <p className="muted">Quer reservar uma mesa? <Link to="/">Volte à página inicial</Link> e use <strong>Agendar horário</strong>.</p>
      </main>
    </div>
  );
}
