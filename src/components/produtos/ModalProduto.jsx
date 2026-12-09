import { useEffect, useState } from 'react';
import Alerta from '../Alerta';
import Modal from '../Modal';
import useAlerta from '../../hooks/useAlerta';
import { urlDaMidia } from '../../config/env';
import { produtosService } from '../../services/produtosService';
import { textoDoErro } from '../../utils/erros';
import { lerPreco, precoParaCampo } from '../../utils/moeda';

const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANHO_MAXIMO = 2 * 1024 * 1024;

/** Cadastra (produto === null) ou edita um prato ou bebida, com pré-visualização da foto antes de salvar. */
export default function ModalProduto({ produto, aoFechar, aoSalvar }) {
  const [nome, setNome] = useState(produto ? produto.nome : '');
  const [descricao, setDescricao] = useState(produto ? produto.descricao : '');
  const [preco, setPreco] = useState(produto ? precoParaCampo(produto.preco) : '');
  const [categoria, setCategoria] = useState(produto ? produto.categoria : 'PRATO');
  const [ativo, setAtivo] = useState(produto ? produto.ativo : true);
  const [foto, setFoto] = useState(null);
  const [previaLocal, setPreviaLocal] = useState(null);
  const [removerFoto, setRemoverFoto] = useState(false);
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const { alerta, mostrar } = useAlerta();

  const temFotoEnviada = Boolean(produto && produto.fotoUrl.startsWith('/api/produtos/'));

  useEffect(() => {
    if (!foto) {
      setPreviaLocal(null);
      return undefined;
    }
    const url = URL.createObjectURL(foto);
    setPreviaLocal(url);
    return () => URL.revokeObjectURL(url);
  }, [foto]);

  function escolherFoto(evento) {
    const arquivo = evento.target.files[0];
    if (!arquivo) {
      setFoto(null);
      return;
    }
    if (!TIPOS_FOTO.includes(arquivo.type)) {
      setErros((e) => ({ ...e, foto: 'Use uma imagem JPEG, PNG ou WebP.' }));
      evento.target.value = '';
      return;
    }
    if (arquivo.size > TAMANHO_MAXIMO) {
      setErros((e) => ({ ...e, foto: 'A foto deve ter no máximo 2 MB.' }));
      evento.target.value = '';
      return;
    }
    setErros((e) => ({ ...e, foto: undefined }));
    setFoto(arquivo);
    setRemoverFoto(false);
  }

  function validar() {
    const novos = {};
    if (!nome.trim()) novos.nome = 'Informe o nome.';
    if (!descricao.trim()) novos.descricao = 'Informe a descrição.';
    if (lerPreco(preco) === null) novos.preco = 'Informe um preço válido maior que zero, por exemplo 49,90.';
    return novos;
  }

  async function enviar(evento) {
    evento.preventDefault();
    const novos = { ...validar(), foto: erros.foto };
    setErros(novos);
    if (novos.nome || novos.descricao || novos.preco) return;

    const dados = {
      nome: nome.trim(),
      descricao: descricao.trim(),
      preco: lerPreco(preco),
      categoria,
      ativo,
      removerFoto: removerFoto && !foto,
    };
    setEnviando(true);
    try {
      if (produto) await produtosService.atualizar(produto.id, dados, foto);
      else await produtosService.criar(dados, foto);
      aoSalvar(produto ? 'Produto atualizado.' : 'Produto cadastrado.');
    } catch (erro) {
      setErros(erro.campos || {});
      mostrar(textoDoErro(erro));
      setEnviando(false);
    }
  }

  const previa = previaLocal || (produto && !removerFoto ? urlDaMidia(produto.fotoUrl) : null);

  return (
    <Modal className="largo" aoFechar={aoFechar}>
      <h2>{produto ? 'Editar produto' : 'Novo produto'}</h2>
      <Alerta alerta={alerta} />
      <form noValidate onSubmit={enviar}>
        <div className="campo">
          <label htmlFor="produto-categoria">Categoria</label>
          <select id="produto-categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="PRATO">Prato</option>
            <option value="SOBREMESA">Sobremesa</option>
            <option value="BEBIDA">Bebida</option>
          </select>
        </div>
        <div className="campo">
          <label htmlFor="produto-nome">Nome</label>
          <input id="produto-nome" type="text" maxLength="100" required aria-invalid={erros.nome ? 'true' : undefined}
            value={nome} onChange={(e) => setNome(e.target.value)} />
          {erros.nome && <span className="erro-campo">{erros.nome}</span>}
        </div>
        <div className="campo">
          <label htmlFor="produto-descricao">Descrição ({descricao.length}/400)</label>
          <textarea id="produto-descricao" rows="3" maxLength="400" required aria-invalid={erros.descricao ? 'true' : undefined}
            value={descricao} onChange={(e) => setDescricao(e.target.value)} />
          {erros.descricao && <span className="erro-campo">{erros.descricao}</span>}
        </div>
        <div className="campo">
          <label htmlFor="produto-preco">Preço (R$)</label>
          <input id="produto-preco" className="campo-medio" type="text" inputMode="decimal" placeholder="49,90" required
            aria-invalid={erros.preco ? 'true' : undefined} value={preco} onChange={(e) => setPreco(e.target.value)} />
          {erros.preco && <span className="erro-campo">{erros.preco}</span>}
        </div>

        <div className="campo">
          <label htmlFor="produto-foto">Foto (JPEG, PNG ou WebP, até 2 MB)</label>
          {previa ? (
            <img className="previa-foto" src={previa} alt="Pré-visualização da foto do produto" />
          ) : (
            <p className="muted">{removerFoto ? 'Será usada a imagem padrão.' : 'Sem foto: será usada uma imagem padrão.'}</p>
          )}
          <input id="produto-foto" type="file" accept="image/jpeg,image/png,image/webp" onChange={escolherFoto}
            aria-invalid={erros.foto ? 'true' : undefined} />
          {erros.foto && <span className="erro-campo">{erros.foto}</span>}
          {temFotoEnviada && !foto && (
            <label className="linha-opcao">
              <input type="checkbox" checked={removerFoto} onChange={(e) => setRemoverFoto(e.target.checked)} /> Remover a foto enviada (usar imagem padrão)
            </label>
          )}
        </div>

        <div className="campo">
          <label className="linha-opcao">
            <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} /> Visível no cardápio da página inicial
          </label>
        </div>

        <div className="acoes">
          <button className="botao" type="button" onClick={aoFechar}>Cancelar</button>
          <button className="botao principal" type="submit" disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar'}</button>
        </div>
      </form>
    </Modal>
  );
}
