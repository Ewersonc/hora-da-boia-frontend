// Máscara e validação de telefone brasileiro: (83) 99999-0000 ou (83) 3333-0000.

export function somenteDigitos(valor) {
  return (valor || '').replace(/\D/g, '');
}

/** Aplica a máscara enquanto a pessoa digita (aceita colar com +55 ou com formatação). */
export function mascararTelefone(valor) {
  let d = somenteDigitos(valor);
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Mesma regra do backend: DDD válido e 8 dígitos (fixo) ou 9 dígitos começando em 9 (celular). */
export function telefoneValido(valor) {
  const d = somenteDigitos(valor);
  if (d.length !== 10 && d.length !== 11) return false;
  if (d[0] === '0' || d[1] === '0') return false;
  return d.length === 10 || d[2] === '9';
}
