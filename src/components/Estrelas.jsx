import Icone from './layout/Icones';

const ROTULOS = ['Péssimo', 'Ruim', 'Regular', 'Bom', 'Excelente'];

/** Estrelas somente para exibir (nota de 0 a 5). */
export function EstrelasLeitura({ valor, tamanho = 18 }) {
  return (
    <span className="estrelas" role="img" aria-label={`${valor} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= valor ? 'estrela cheia' : 'estrela'}>
          <Icone nome="estrela" tamanho={tamanho} fill={n <= valor ? 'currentColor' : 'none'} />
        </span>
      ))}
    </span>
  );
}

/** Seleção de nota de 1 a 5 estrelas, acessível por teclado (grupo de botões de opção). */
export function EstrelasEntrada({ valor, aoMudar }) {
  return (
    <div className="estrelas entrada" role="radiogroup" aria-label="Nota de 1 a 5 estrelas">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n} type="button" role="radio" aria-checked={valor === n} aria-label={`${n} ${n === 1 ? 'estrela' : 'estrelas'}: ${ROTULOS[n - 1]}`}
          className={n <= valor ? 'estrela cheia' : 'estrela'} onClick={() => aoMudar(n)}
        >
          <Icone nome="estrela" tamanho={34} fill={n <= valor ? 'currentColor' : 'none'} />
        </button>
      ))}
      <span className="estrelas-rotulo" aria-live="polite">{valor ? ROTULOS[valor - 1] : 'Toque para avaliar'}</span>
    </div>
  );
}
