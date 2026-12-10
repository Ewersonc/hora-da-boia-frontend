import { urlDaMidia } from '../../config/env';
import { moeda } from '../../utils/moeda';

export default function CartaoProduto({ produto }) {
  return (
    <article className="produto">
      <img src={urlDaMidia(produto.fotoUrl)} alt={produto.nome} loading="lazy" width="400" height="300" />
      <div className="produto-corpo">
        <h4>{produto.nome}</h4>
        <p title={produto.descricao}>{produto.descricao}</p>
        <span className="preco">{moeda(produto.preco)}</span>
      </div>
    </article>
  );
}
