// Endereço da API. Vem de VITE_API_URL (arquivo .env); sem ele, usa o backend local.
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

// Caminhos de imagem devolvidos pela API são relativos ao backend (ex.: /imagens/..., /api/produtos/1/foto).
export function urlDaMidia(caminho) {
  if (!caminho) return '';
  return /^https?:\/\//.test(caminho) ? caminho : API_URL + caminho;
}
