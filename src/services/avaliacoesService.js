import { http } from './http';

export const avaliacoesService = {
  avaliar: (corpo) => http('/api/avaliacoes', { metodo: 'POST', corpo }),
  minhas: () => http('/api/avaliacoes/minhas'),
  historico: (nota) => http(`/api/admin/avaliacoes${nota ? `?nota=${nota}` : ''}`),
};
