import { http } from './http';

export const mapaService = {
  /** Situação das mesas. Sem argumento, o backend usa o momento atual. momento: 'AAAA-MM-DDTHH:MM:SS'. */
  buscar: (momento) => http(`/api/atendimento/mapa-mesas${momento ? `?momento=${momento}` : ''}`),
};
