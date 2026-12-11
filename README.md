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

## Rotas e perfis

| Rota | Tela | Perfis |
| --- | --- | --- |
| `/` | Home: cardápio por abas (pratos, bebidas, sobremesas) e **Agendar horário** | público |
| `/entrar` | Acesso com e-mail e senha | público |
| `/reservar`, `/minhas-reservas` | Nova reserva e reservas do cliente (com avaliação da visita) | CLIENTE |
| `/agenda`, `/mapa-mesas`, `/balcao` | Agenda do dia, mapa de mesas e reserva de balcão | ATENDENTE, ADMINISTRADOR |
| `/produtos`, `/mesas`, `/configuracoes`, `/atendentes`, `/avaliacoes`, `/historico` | Administração | ADMINISTRADOR |

Quem não tem sessão vai para `/entrar`; quem não tem o perfil da rota volta para `/`. Quando a API responde 401, a sessão é encerrada automaticamente. As permissões são validadas de novo no backend.

## Como o sistema se comporta

- **Home:** imagem de fundo e dois botões. *Cardápio* abre um painel com abas e rolagem própria, com os produtos vindos da API. *Agendar horário* abre um modal de nome e telefone (com máscara) e segue para a reserva.
- **Nova reserva:** três etapas (data e pessoas, horário, confirmação). Os horários livres e indisponíveis vêm do backend; o frontend não calcula disponibilidade.
- **Painéis da equipe:** sidebar à esquerda (`PainelLayout`) que recolhe e expande, com a preferência salva no navegador, e vira gaveta em telas até 900 px. Os itens vêm de `config/menus.js` conforme o perfil.
- **Mapa de mesas:** cartões verdes (livre), amarelos (reservada) e vermelhos (ocupada), com atualização a cada 30 s, consulta de outro horário e ações *Cliente chegou*, *Não compareceu* e *Cancelar reserva*.
- **Avaliações:** o cliente dá de 1 a 5 estrelas e um comentário curto; o administrador vê o histórico, a média e o filtro por nota.
- **Cardápio (admin):** cadastro, edição, desativação e exclusão de pratos, sobremesas e bebidas, com pré-visualização da foto.
- **Telefone:** máscara `(83) 99999-0000` e validação na identificação, na reserva de balcão e no cadastro de atendente.
- **Imagem de fundo:** a Home usa `public/imagens/hero.svg`. Para usar uma foto, coloque `public/imagens/hero.jpg` e troque `--hero-imagem` em `src/styles/estilo.css`. As fotos dos produtos vêm do backend.

## Estrutura de pastas

```
src/
  main.jsx              ponto de entrada (Router + AuthProvider)
  App.jsx               tabela de rotas e perfis permitidos
  config/               env.js (API_URL) e menus.js (menu por perfil)
  contexts/             AuthContext (sessão do usuário)
  hooks/                useAuth, useAlerta
  routes/               RotaProtegida (sessão e layout) e RequerPerfil
  services/             http.js (cliente HTTP + token JWT) e um serviço por assunto
  utils/                datas, status, erros, telefone, moeda
  components/           Alerta, Modal, ModalConfirmar, Estrelas, FichasHorario, SeloStatus
    layout/             PainelLayout, ClienteLayout, CabecalhoPagina, Indicador, Icones
    home/               Cardapio, CartaoProduto, ModalAgendar
    reservas/           CartaoReserva e modais de alterar, cancelar e avaliar
    produtos/ mesas/ atendentes/   modais de cadastro
  pages/                uma página por tela
  styles/estilo.css     estilos globais (cores, botões, cartões e tabelas)
```

## Hospedagem

`npm run build` gera arquivos estáticos em `dist/`, que podem ser publicados em qualquer hospedagem estática (Netlify, Vercel, Cloudflare Pages, GitHub Pages ou Nginx). Como o app usa rotas do React Router, configure a hospedagem para devolver o `index.html` em qualquer caminho (por exemplo, `try_files $uri /index.html;` no Nginx).
