import { http } from './http';

export const cardapioService = {
  /** Cardápio público (só produtos ativos): { pratos: [...], bebidas: [...] }. */
  listar: () => http('/api/cardapio'),
};
