import { http } from './http';

/** Monta o corpo multipart: os dados em JSON na parte "dados" e, se houver, o arquivo na parte "foto". */
function formulario(dados, foto) {
  const form = new FormData();
  form.append('dados', new Blob([JSON.stringify(dados)], { type: 'application/json' }));
  if (foto) form.append('foto', foto);
  return form;
}

export const produtosService = {
  listar: () => http('/api/admin/produtos'),
  criar: (dados, foto) => http('/api/admin/produtos', { metodo: 'POST', corpo: formulario(dados, foto) }),
  atualizar: (id, dados, foto) => http(`/api/admin/produtos/${id}`, { metodo: 'PUT', corpo: formulario(dados, foto) }),
  alterarSituacao: (id, ativo) => http(`/api/admin/produtos/${id}/situacao`, { metodo: 'PATCH', corpo: { ativo } }),
  excluir: (id) => http(`/api/admin/produtos/${id}`, { metodo: 'DELETE' }),
};
