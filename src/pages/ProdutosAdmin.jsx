import { useCallback, useEffect, useState } from 'react';
import Alerta from '../components/Alerta';
import CabecalhoPagina from '../components/layout/CabecalhoPagina';
import ModalConfirmar from '../components/ModalConfirmar';
import ModalProduto from '../components/produtos/ModalProduto';
import { urlDaMidia } from '../config/env';
import useAlerta from '../hooks/useAlerta';
import { produtosService } from '../services/produtosService';
import { textoDoErro } from '../utils/erros';
import { moeda } from '../utils/moeda';

const FILTROS = [['TODOS', 'Todos'], ['PRATO', 'Pratos'], ['SOBREMESA', 'Sobremesas'], ['BEBIDA', 'Bebidas']];
const ROTULO_CATEGORIA = { PRATO: 'Prato', SOBREMESA: 'Sobremesa', BEBIDA: 'Bebida' };

export default function ProdutosAdmin() {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState('TODOS');
  const [editando, setEditando] = useState(undefined); // undefined: modal fechado; null: novo produto
  const [excluindo, setExcluindo] = useState(null);
  const { alerta, mostrar, limpar } = useAlerta();

  const carregar = useCallback(async () => {
    try {
      setProdutos(await produtosService.listar());
      limpar();
    } catch (erro) {
      mostrar(textoDoErro(erro));
    } finally {
      setCarregando(false);
    }
  }, [limpar, mostrar]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function alternarSituacao(produto) {
    try {
      await produtosService.alterarSituacao(produto.id, !produto.ativo);
      await carregar();
      mostrar(produto.ativo ? 'Produto desativado: deixou de aparecer na página inicial.' : 'Produto reativado.', 'sucesso');
    } catch (erro) {
      mostrar(textoDoErro(erro));
    }
  }

  async function excluir() {
    const produto = excluindo;
    try {
      await produtosService.excluir(produto.id);
      setExcluindo(null);
      await carregar();
      mostrar(`"${produto.nome}" foi excluído.`, 'sucesso');
    } catch (erro) {
      setExcluindo(null);
      mostrar(textoDoErro(erro));
    }
  }

  async function aoSalvar(mensagem) {
    setEditando(undefined);
    await carregar();
    mostrar(mensagem, 'sucesso');
  }

  const visiveis = produtos.filter((p) => filtro === 'TODOS' || p.categoria === filtro);

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Cardápio" subtitulo="Pratos e bebidas exibidos na página inicial.">
        <button className="botao principal" type="button" onClick={() => setEditando(null)}>+ Novo produto</button>
      </CabecalhoPagina>
      <Alerta alerta={alerta} />

      <div className="abas" role="tablist" aria-label="Filtrar por categoria">
        {FILTROS.map(([valor, texto]) => (
          <button key={valor} className="botao" type="button" role="tab" aria-selected={filtro === valor} onClick={() => setFiltro(valor)}>
            {texto}
          </button>
        ))}
      </div>

      <div className="tabela-rolagem">
        <table>
          <thead>
            <tr><th>Foto</th><th>Nome</th><th>Categoria</th><th>Preço</th><th>Situação</th><th>Ações</th></tr>
          </thead>
          <tbody>
            {visiveis.map((p) => (
              <tr key={p.id}>
                <td><img className="miniatura" src={urlDaMidia(p.fotoUrl)} alt="" loading="lazy" /></td>
                <td>{p.nome}</td>
                <td>{ROTULO_CATEGORIA[p.categoria]}</td>
                <td>{moeda(p.preco)}</td>
                <td><span className={`selo ${p.ativo ? '' : 'inativo'}`}>{p.ativo ? 'Ativo' : 'Inativo'}</span></td>
                <td>
                  <div className="acoes">
                    <button className="botao pequeno" type="button" onClick={() => setEditando(p)}>Editar</button>
                    <button className="botao pequeno" type="button" onClick={() => alternarSituacao(p)}>{p.ativo ? 'Desativar' : 'Reativar'}</button>
                    <button className="botao pequeno perigo" type="button" onClick={() => setExcluindo(p)}>Excluir</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!carregando && visiveis.length === 0 && <p className="vazio">Nenhum produto nesta categoria.</p>}
      <p className="muted">Desativar esconde o produto da página inicial e pode ser desfeito. Excluir remove o produto de vez.</p>

      {editando !== undefined && (
        <ModalProduto key={editando ? editando.id : 'novo'} produto={editando} aoFechar={() => setEditando(undefined)} aoSalvar={aoSalvar} />
      )}
      {excluindo && (
        <ModalConfirmar
          titulo="Excluir produto"
          mensagem={`Excluir "${excluindo.nome}" definitivamente? Esta ação não pode ser desfeita. Para apenas esconder, use Desativar.`}
          textoConfirmar="Excluir"
          aoConfirmar={excluir}
          aoFechar={() => setExcluindo(null)}
        />
      )}
    </div>
  );
}
