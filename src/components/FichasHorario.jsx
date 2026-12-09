import { horaDe } from '../utils/datas';

/**
 * Horários da grade do dia como fichas: livres (selecionáveis), selecionado e indisponíveis (desabilitados).
 * Os dois conjuntos vêm do backend, que é quem decide o que está livre.
 */
export default function FichasHorario({ horarios, indisponiveis = [], escolhido, aoEscolher }) {
  const itens = [
    ...horarios.map((h) => ({ texto: horaDe(h), livre: true })),
    ...indisponiveis.map((h) => ({ texto: horaDe(h), livre: false })),
  ].sort((a, b) => a.texto.localeCompare(b.texto));

  return (
    <div className="fichas" role="group" aria-label="Horários do dia">
      {itens.map(({ texto, livre }) => (
        <button
          key={texto}
          className={`ficha${livre ? '' : ' indisponivel'}`}
          type="button"
          disabled={!livre}
          aria-pressed={livre ? escolhido === texto : undefined}
          title={livre ? undefined : 'Horário indisponível'}
          onClick={() => aoEscolher(texto)}
        >
          {texto}
        </button>
      ))}
    </div>
  );
}
