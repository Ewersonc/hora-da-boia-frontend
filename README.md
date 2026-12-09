# Hora da Boia — Frontend (Vite + React)

Interface web do sistema de reservas de mesas **Hora da Boia** (trabalho de Engenharia de Software de Ewerson Costa e Darlison Valdivino), feita com **Vite + React** e **React Router**. Consome a API do projeto `hora-da-boia-backend`.

## Como rodar (VS Code)

Pré-requisito: Node.js 18 ou mais novo.

1. Suba o backend (veja o README do `hora-da-boia-backend`). Ele deve estar em `http://localhost:8080`.
2. Abra esta pasta no VS Code, abra o terminal (Ctrl + `) e rode:

```bash
npm install
npm run dev
```

3. Acesse http://localhost:5500.

O Vite usa a porta **5500** (e não a 5173 padrão) porque ela já está liberada no CORS do backend. Se preferir outra porta, inclua-a em `CORS_ORIGENS` no backend.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento com recarga automática |
| `npm run build` | Gera a versão de produção na pasta `dist/` |
| `npm run preview` | Serve a pasta `dist/` localmente para conferir o build |

## Configuração

O endereço da API vem da variável `VITE_API_URL`, definida no arquivo `.env` (modelo em `.env.example`):

```
VITE_API_URL=http://localhost:8080
```

Em produção, defina `VITE_API_URL` com o endereço público da API **antes** de rodar `npm run build` (o valor é gravado no build) e informe o endereço do front em `CORS_ORIGENS` no backend.

## Telas

- `/` **Home** (pública): imagem de fundo, botões *Cardápio* e *Agendar horário*. O cardápio abre na própria página, com pratos e bebidas vindos da API (`GET /api/cardapio`). *Agendar horário* abre um modal com nome e telefone (máscara brasileira) e segue para `/reservar`.
- `/entrar`: acesso com e-mail e senha (equipe e clientes que já têm conta com senha).
- `/produtos` (administrador): gestão do cardápio, com pré-visualização da foto, validações, confirmação de exclusão e mensagens de resultado.
- **Painéis da equipe** (`/agenda`, `/balcao`, e para o administrador `/produtos`, `/mesas`, `/configuracoes`, `/atendentes`, `/historico`): usam `components/layout/PainelLayout.jsx`, com sidebar fixa à esquerda. Ela recolhe e expande (a preferência fica salva no navegador) e, em telas até 900 px, vira uma gaveta aberta pelo botão de menu. Os itens vêm de `config/menus.js` conforme o perfil: o atendente vê só Agenda e Reserva de balcão. As permissões continuam sendo validadas no backend.
- **Mapa de mesas** (`/mapa-mesas`, atendente e administrador): cartões por mesa em verde (livre), amarelo (reservada) e vermelho (ocupada), com contadores, atualização a cada 30 s, consulta de outro horário e ações *Cliente chegou*, *Não compareceu* e *Cancelar reserva*.
- **Avaliações:** o cliente avalia a visita em *Minhas reservas* (1 a 5 estrelas e comentário curto). O administrador vê o histórico, a média e o filtro por nota em `/avaliacoes`.
- **Páginas do cliente** (`/reservar`, `/minhas-reservas`): `components/layout/ClienteLayout.jsx`, mesma ambientação da Home e sem sidebar. A nova reserva mostra etapas, seletor de pessoas, atalhos de data e todos os horários da grade (livres, selecionado e indisponíveis), consultando `GET /api/disponibilidade` a cada mudança. O frontend não calcula disponibilidade: usa exatamente o que o backend devolve.
- **Componentes compartilhados:** `CabecalhoPagina`, `Indicador`, `Icones`, `Modal`, `ModalConfirmar`, `SeloStatus`, `FichasHorario` e as classes de `src/styles/estilo.css` (cores, botões, campos, cartões e tabelas vêm das mesmas variáveis da Home).

**Imagem de fundo:** a Home usa `public/imagens/hero.svg`, uma ilustração. Para usar uma foto de verdade, coloque `public/imagens/hero.jpg` e troque `--hero-imagem` em `src/styles/estilo.css`. As fotos dos produtos vêm do backend.

## Estrutura de pastas

```
src/
  main.jsx              ponto de entrada (Router + AuthProvider)
  App.jsx               tabela de rotas e perfis permitidos
  config/               env.js (API_URL) e menus.js (menu por perfil)
  contexts/             AuthContext (sessão do usuário)
  hooks/                useAuth, useAlerta
  routes/               RotaProtegida (exige sessão e perfil)
  services/             http.js (cliente HTTP + token JWT) e um serviço por assunto
                        (auth, cardapio, produtos, disponibilidade, reservas, mesas, atendentes, configuracoes)
  utils/                datas.js, status.js, erros.js, telefone.js, moeda.js
  components/           Alerta, Modal, FichasHorario, SeloStatus
    reservas/           CartaoReserva e modais de alterar/cancelar
    mesas/              ModalMesa
    atendentes/         ModalAtendente
    home/               Cardapio, CartaoProduto, ModalAgendar
    layout/             PainelLayout, ClienteLayout, CabecalhoPagina, Indicador, Icones
    produtos/           ModalProduto
  pages/                uma página por tela
  styles/estilo.css     estilos globais
```

## Rotas e perfis

| Rota | Página | Perfis |
| --- | --- | --- |
| `/` | Home (cardápio e Agendar horário) | público |
| `/entrar` | Acesso com e-mail e senha | público |
| `/reservar`, `/minhas-reservas` | Cliente | CLIENTE |
| `/agenda`, `/balcao` | Equipe | ATENDENTE, ADMINISTRADOR |
| `/produtos`, `/mesas`, `/configuracoes`, `/atendentes`, `/historico` | Administração | ADMINISTRADOR |

Quem não tem sessão vai para `/entrar`; quem não tem o perfil da rota volta para `/`. Quando a API responde 401, a sessão é encerrada automaticamente.

## Hospedagem

`npm run build` gera arquivos estáticos em `dist/`, que podem ser publicados em qualquer hospedagem estática (Netlify, Vercel, Cloudflare Pages, GitHub Pages ou Nginx). Como o app usa rotas do React Router, configure a hospedagem para devolver o `index.html` em qualquer caminho (por exemplo, `try_files $uri /index.html;` no Nginx).
