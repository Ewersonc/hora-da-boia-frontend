import Icone from './Icones';

/** Cartão de indicador (número em destaque). tom: '', 'sucesso', 'perigo'. */
export default function Indicador({ icone, rotulo, valor, tom = '' }) {
  return (
    <div className={`indicador ${tom}`}>
      <span className="indicador-icone"><Icone nome={icone} /></span>
      <div>
        <p className="indicador-valor">{valor}</p>
        <p className="indicador-rotulo">{rotulo}</p>
      </div>
    </div>
  );
}
