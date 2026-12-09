const formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function moeda(valor) {
  return formato.format(Number(valor));
}

/** Converte o texto digitado ("49,90", "R$ 49.90") em número, ou null se não for um preço válido. */
export function lerPreco(texto) {
  const limpo = String(texto || '').replace(/R\$|\s/g, '').replace(',', '.');
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(limpo)) return null;
  const numero = Number(limpo);
  return numero > 0 ? numero : null;
}

/** Valor numérico para o campo de edição, no formato brasileiro (ex.: 49,9). */
export function precoParaCampo(valor) {
  return String(valor).replace('.', ',');
}
