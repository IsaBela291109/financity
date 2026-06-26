# FinanCity 🏙️💰

FinanCity é um jogo digital educativo e interativo de tabuleiro com foco em ensinar o funcionamento do sistema financeiro brasileiro (Pix, Selic, CMN, limites de crédito, tarifas bancárias e o perigo do cartão de crédito rotativo).

## Como Executar Localmente

1. Abra um terminal na pasta do projeto.
2. Certifique-se de instalar as dependências de desenvolvimento:
   ```bash
   npm install
   ```
3. Inicie o servidor local:
   ```bash
   npm run dev
   ```
4. Abra o navegador no endereço exibido no terminal (normalmente `http://localhost:5173`).

## Como Publicar no Netlify

Este projeto é compatível com o Netlify. Ao criar um novo site a partir do repositório Git, configure:
* **Build command**: `npm run build`
* **Publish directory**: `dist`
* **Node version**: 18+ (Netlify gerencia automaticamente)

---

Desenvolvido com carinho pelo Antigravity da Google DeepMind.
