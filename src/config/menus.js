// Menu de navegação de cada perfil (usado pela sidebar e pelo menu do cliente) e página inicial depois do login.
// Cada item: texto, destino, ícone (veja components/layout/Icones.jsx) e grupo (rótulo de seção na sidebar).
const AGENDA = { texto: 'Agenda', destino: '/agenda', icone: 'agenda', grupo: 'Operação' };
const MAPA = { texto: 'Mapa de mesas', destino: '/mapa-mesas', icone: 'mapa', grupo: 'Operação' };
const BALCAO = { texto: 'Reserva de balcão', destino: '/balcao', icone: 'balcao', grupo: 'Operação' };

export const MENUS = {
  CLIENTE: [
    { texto: 'Nova reserva', destino: '/reservar', icone: 'nova' },
    { texto: 'Minhas reservas', destino: '/minhas-reservas', icone: 'reservas' },
  ],
  ATENDENTE: [AGENDA, MAPA, BALCAO],
  ADMINISTRADOR: [
    AGENDA,
    MAPA,
    BALCAO,
    { texto: 'Cardápio', destino: '/produtos', icone: 'cardapio', grupo: 'Gestão' },
    { texto: 'Mesas', destino: '/mesas', icone: 'mesas', grupo: 'Gestão' },
    { texto: 'Configurações', destino: '/configuracoes', icone: 'configuracoes', grupo: 'Gestão' },
    { texto: 'Atendentes', destino: '/atendentes', icone: 'atendentes', grupo: 'Gestão' },
    { texto: 'Avaliações', destino: '/avaliacoes', icone: 'estrela', grupo: 'Gestão' },
    { texto: 'Histórico', destino: '/historico', icone: 'historico', grupo: 'Gestão' },
  ],
};

export const ROTULO_PERFIL = { ATENDENTE: 'Atendente', ADMINISTRADOR: 'Administrador', CLIENTE: 'Cliente' };

export function destinoDoPerfil(perfil) {
  return perfil === 'CLIENTE' ? '/reservar' : '/agenda';
}
