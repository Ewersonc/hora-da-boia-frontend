/** Título da página com subtítulo e área de ações (botões à direita). Padrão dos painéis. */
export default function CabecalhoPagina({ titulo, subtitulo, children }) {
  return (
    <header className="pagina-cabecalho">
      <div>
        <h1>{titulo}</h1>
        {subtitulo && <p className="muted">{subtitulo}</p>}
      </div>
      {children && <div className="pagina-acoes">{children}</div>}
    </header>
  );
}
