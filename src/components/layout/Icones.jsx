// Ícones de traço simples (estilo Feather), sem dependências. Uso: <Icone nome="agenda" />.
const CAMINHOS = {
  agenda: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  balcao: <><circle cx="12" cy="12" r="10" /><path d="M12 8v8M8 12h8" /></>,
  cardapio: <><path d="M4 3v7a3 3 0 0 0 3 3h0V3M7 3v18M17 3c-2 2-3 5-3 8h3v10" /></>,
  mesas: <><rect x="3" y="4" width="18" height="6" rx="1.5" /><path d="M6 10v10M18 10v10M3 20h18" /></>,
  configuracoes: <><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></>,
  atendentes: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20c0-2.6-1.6-4.6-4-5.6" /></>,
  historico: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  reservas: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4" /></>,
  nova: <><path d="M12 5v14M5 12h14" /></>,
  sair: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></>,
  menu: <><path d="M3 6h18M3 12h18M3 18h18" /></>,
  fechar: <><path d="M6 6l12 12M18 6L6 18" /></>,
  recolher: <><path d="M15 6l-6 6 6 6" /></>,
  expandir: <><path d="M9 6l6 6-6 6" /></>,
  inicio: <><path d="M3 11l9-8 9 8M5 10v10h14V10" /></>,
  pessoas: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6" /></>,
  relogio: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  estrela: <><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></>,
  mapa: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  check: <><path d="M5 12l5 5L20 7" /></>,
};

export default function Icone({ nome, tamanho = 20, ...resto }) {
  return (
    <svg
      className="icone" width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...resto}
    >
      {CAMINHOS[nome]}
    </svg>
  );
}
