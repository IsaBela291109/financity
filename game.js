// BOARD SPACES DEFINITIONS
const BOARD_SPACES = [
  { id: 0, name: "CMN", type: "start", icon: "🏛️", description: "Conselho Monetário Nacional. Define a Selic e regras globais do sistema. Ao passar por aqui, você recebe seu salário e as regras econômicas mudam!" },
  { id: 1, name: "Banco Comercial", type: "buy", icon: "🏦", cost: 4000, rent: 400, description: "Instituição autorizada a captar depósitos e conceder crédito. Compre para cobrar tarifas ou faça depósitos/empréstimos." },
  { id: 2, name: "Sorte ou Revés", type: "event", icon: "✉️", description: "Casa de Carta. Sorteie uma carta de evento do mercado financeiro e aplique seu efeito." },
  { id: 3, name: "Corretora", type: "buy", icon: "📈", cost: 3000, rent: 300, description: "Distribui títulos e ações. Compre para ganhar taxas de corretagem ou invista em Ações da Bolsa de Valores." },
  { id: 4, name: "Trabalhar Financeiramente", type: "special", icon: "💼", description: "Você realizou um serviço financeiro extra. Receba R$ 500 e escolha entre poupar ou consumir!" },
  { id: 5, name: "Pix (SPI)", type: "infra", icon: "⚡", cost: 2500, rent: 250, description: "Infraestrutura de liquidação instantânea. Compre para cobrar pedágio ou transfira fundos grátis para outros jogadores." },
  { id: 6, name: "Sorte ou Revés", type: "event", icon: "✉️", description: "Casa de Carta. Sorteie uma carta de evento do mercado financeiro e aplique seu efeito." },
  { id: 7, name: "Selic", type: "infra", icon: "⏱️", cost: 3500, rent: 350, description: "Taxa básica de juros da economia. Compre esta infraestrutura ou invista em Títulos Públicos federais garantidos pelo Tesouro Nacional." },
  { id: 8, name: "Arranjos de Pagamento", type: "buy", icon: "💳", cost: 2000, rent: 200, description: "Regras de cartões de débito/crédito. Pague uma fatura de R$ 500 no cartão de crédito ao cair aqui." },
  { id: 9, name: "Quem Fiscaliza", type: "penalty", icon: "🔍", description: "Banco Central e CVM auditam os participantes. Se você estiver irregular ou com dívidas altas, será multado." },
  { id: 10, name: "CIP", type: "infra", icon: "📄", cost: 2500, rent: 250, description: "Câmara Interbancária de Pagamentos. Liquida boletos. Pague boletos pendentes ou receba reembolsos fiscais." },
  { id: 11, name: "Sorte ou Revés", type: "event", icon: "✉️", description: "Casa de Carta. Sorteie uma carta de evento do mercado financeiro e aplique seu efeito." },
  { id: 12, name: "Taxas Bancárias", type: "penalty", icon: "💸", description: "Tarifas de manutenção e serviços administrativos. Pague R$ 100 de taxa de serviços." },
  { id: 13, name: "Quem Dá as Taxas", type: "special", icon: "🔨", description: "Copom (Comitê de Política Monetária). Uma reunião de emergência ajusta a Taxa Selic em +/- 2%." },
  { id: 14, name: "Engrenagem Financeira", type: "special", icon: "⚙️", description: "Escolha um mercado para atuar (Monetário, Crédito, Câmbio ou Capitais) e execute ações especiais de acordo com seu perfil." },
  { id: 15, name: "Sorte ou Revés", type: "event", icon: "✉️", description: "Casa de Carta. Sorteie uma carta de evento do mercado financeiro e aplique seu efeito." },
  { id: 16, name: "Quem Dá Limite", type: "special", icon: "📊", description: "Análise de Score de Crédito. Os bancos avaliam sua ficha e aumentam ou reduzem seu limite em R$ 2.000." },
  { id: 17, name: "Juros do Cartão", type: "penalty", icon: "🔥", description: "Alerta de Rotativo! Se tiver faturas pendentes, pague agora ou elas serão convertidas em dívida com 35% de juros." },
  { id: 18, name: "Abrir um Banco", type: "special", icon: "🔑", cost: 10000, rent: 1500, description: "Licenciamento bancário. Exige R$ 20.000 de patrimônio e carta de licença do Banco Central. Compre para cobrar tarifas gigantescas de R$ 1.500." },
  { id: 19, name: "STR", type: "infra", icon: "🔗", cost: 3000, rent: 300, description: "Sistema de Transferência de Reservas. Alta liquidação. Apenas proprietários de Bancos podem usar o STR para quitar dívidas com desconto." }
];

// STATE MANAGEMENT
let G = {
  players: [],
  currentPlayerIndex: 0,
  selicRate: 0.10, // 10% a.a.
  creditInterestRate: 0.35, // 35% por volta (rotativo)
  logs: [],
  turnActive: false,
  boardRules: [],
  activeProposal: null // Para compras e investimentos temporários
};

// PROFILE DESCRIPTIONS
const PROFILES = {
  traballador: {
    name: "Trabalhador Assalariado",
    desc: "Salário fixo de R$ 1.000 por volta. Crescimento lento e seguro. Menor risco de falência.",
    baseSalary: 1000
  },
  empresario: {
    name: "Empresário",
    desc: "Salário de R$ 500 por volta. Pode comprar a casa 'Abrir um Banco' se tiver R$ 20.000 acumulados e licença. Sujeito a maiores auditorias.",
    baseSalary: 500
  },
  conservador: {
    name: "Investidor Conservador",
    desc: "Salário de R$ 500 por volta. Ganha +5% de rendimento em títulos públicos (Selic). Menor risco em ações.",
    baseSalary: 500
  },
  arrojado: {
    name: "Investidor Arrojado",
    desc: "Salário de R$ 500 por volta. Ganha +10% de rendimento em ações. Maior risco de perda em crises.",
    baseSalary: 500
  }
};

// 30 CARDS LIST
const CARDS_DECK = [
  // Negativas (10)
  { id: 1, title: "Crise Econômica", type: "negative", icon: "📉", desc: "A economia entrou em recessão global.", effectText: "Todos perdem 10% do patrimônio acumulado.", action: (p) => {
      G.players.forEach(pl => {
        if (!pl.isBankrupt) {
          let loss = Math.floor(calculateWealth(pl) * 0.10);
          pl.cash = Math.max(0, pl.cash - loss);
        }
      });
      G.log("Crise Econômica: Todos os jogadores perderam 10% do patrimônio.");
    }},
  { id: 2, title: "Inflação Alta", type: "negative", icon: "🍞", desc: "A inflação disparou. Seu salário perdeu poder de compra.", effectText: "Seu próximo salário ao passar pelo CMN é reduzido em 20%.", action: (p) => {
      p.buffs.salaryReduction = 1;
      G.log(`${p.name} terá o próximo salário reduzido em 20% devido à inflação.`);
    }},
  { id: 3, title: "Intervenção do BC", type: "negative", icon: "👮", desc: "O Banco Central interveio em atividades de mercado suspeitas.", effectText: "Pague R$ 500 de taxa de auditoria.", action: (p) => {
      payCashOrIncreaseDebt(p, 500);
      G.log(`${p.name} pagou R$ 500 de auditoria regulatória do BC.`);
    }},
  { id: 4, title: "Multa por Taxa Indevida", type: "negative", icon: "⚖️", desc: "Auditoria encontrou cobrança proibida de taxas dos seus clientes.", effectText: "Pague R$ 300 de multa regulatória.", action: (p) => {
      payCashOrIncreaseDebt(p, 300);
      G.log(`${p.name} foi multado em R$ 300 por cobrança indevida.`);
    }},
  { id: 5, title: "Falência de Fornecedor", type: "negative", icon: "💥", desc: "Uma grande empresa em que você detinha ações faliu.", effectText: "Você perde 15% do valor total investido em Ações.", action: (p) => {
      let loss = Math.floor(p.stocks * 0.15);
      p.stocks -= loss;
      G.log(`${p.name} perdeu R$ ${loss} em ações com a falência do fornecedor.`);
    }},
  { id: 6, title: "Cartão no Rotativo", type: "negative", icon: "🔥", desc: "Esquecimento de pagamento de boletos no prazo.", effectText: "Se houver faturas atrasadas, juros imediatos de 35% (rotativo).", action: (p) => {
      if (p.pendingCardBill > 0) {
        let interest = Math.floor(p.pendingCardBill * G.creditInterestRate);
        p.debt += (p.pendingCardBill + interest);
        p.pendingCardBill = 0;
        G.log(`Rotativo ativado! ${p.name} acumulou R$ ${interest} em juros na dívida.`);
      } else {
        G.log(`${p.name} não tinha faturas pendentes. Sem juros cobrados.`);
      }
    }},
  { id: 7, title: "Aumento de Taxas", type: "negative", icon: "💸", desc: "Seu banco de varejo aumentou a cesta de serviços digitais.", effectText: "Pague R$ 100 de tarifa extraordinária.", action: (p) => {
      payCashOrIncreaseDebt(p, 100);
      G.log(`${p.name} pagou R$ 100 de taxa bancária extraordinária.`);
    }},
  { id: 8, title: "Corte de Crédito", type: "negative", icon: "✂️", desc: "Instituições financeiras reduziram a exposição de risco.", effectText: "Seu limite de crédito foi reduzido em R$ 2.000.", action: (p) => {
      p.creditLimit = Math.max(0, p.creditLimit - 2000);
      G.log(`${p.name} teve o limite de crédito reduzido em R$ 2.000.`);
    }},
  { id: 9, title: "Greve Bancária", type: "negative", icon: "🚫", desc: "Sindicato dos bancários paralisou as operações nacionais.", effectText: "Fica sem usar bancos/corretoras no próximo turno.", action: (p) => {
      p.buffs.bankStrike = 1;
      G.log(`${p.name} está sob greve bancária e não poderá usar serviços financeiros no próximo turno.`);
    }},
  { id: 10, title: "Erro de Transferência", type: "negative", icon: "⚠️", desc: "Um Pix agendado falhou gerando estorno com multas.", effectText: "Você perde R$ 200 em taxas operacionais.", action: (p) => {
      payCashOrIncreaseDebt(p, 200);
      G.log(`${p.name} perdeu R$ 200 devido a erro de liquidação Pix.`);
    }},

  // Positivas (10)
  { id: 11, title: "IPO de Empresa", type: "positive", icon: "🚀", desc: "Uma startup inovadora abriu capital na bolsa.", effectText: "Ganhe +20% no próximo rendimento de Ações.", action: (p) => {
      p.buffs.ipoBonus = 1;
      G.log(`${p.name} terá bônus de 20% no próximo rendimento de ações.`);
    }},
  { id: 12, title: "Boom do Crédito", type: "positive", icon: "💰", desc: "Indicadores econômicos positivos e redução do compulsório.", effectText: "Seu limite de crédito aumenta em R$ 2.000.", action: (p) => {
      p.creditLimit += 2000;
      G.log(`Crédito em alta! Limite de ${p.name} subiu R$ 2.000.`);
    }},
  { id: 13, title: "Queda da Selic", type: "positive", icon: "📉", desc: "O Banco Central cortou os juros para estimular o consumo.", effectText: "Todos os jogadores ganham R$ 500 de bônus econômico.", action: (p) => {
      G.players.forEach(pl => { if (!pl.isBankrupt) pl.cash += 500; });
      G.log("Selic caiu! Todos os jogadores receberam R$ 500 de estímulo econômico.");
    }},
  { id: 14, title: "Lucro Extraordinário", type: "positive", icon: "💎", desc: "Você recebeu dividendos não programados de suas empresas parceiras.", effectText: "Receba R$ 1.000 em conta.", action: (p) => {
      p.cash += 1000;
      G.log(`${p.name} recebeu R$ 1.000 de lucros extraordinários.`);
    }},
  { id: 15, title: "Investimento Bem-Sucedido", type: "positive", icon: "🎯", desc: "Seus aportes na bolsa superaram as metas do mercado.", effectText: "Ganhe 15% sobre o valor investido em Ações.", action: (p) => {
      let profit = Math.floor(p.stocks * 0.15);
      p.cash += profit;
      G.log(`${p.name} resgatou R$ ${profit} de lucros das ações.`);
    }},
  { id: 16, title: "Pix Premiado", type: "positive", icon: "📱", desc: "Ganhou um sorteio promovido pelo seu arranjo de pagamentos.", effectText: "Receba R$ 500 via Pix instantaneamente.", action: (p) => {
      p.cash += 500;
      G.log(`${p.name} recebeu R$ 500 no Pix Premiado!`);
    }},
  { id: 17, title: "Aumento Salarial", type: "positive", icon: "📈", desc: "Reconhecimento profissional e promoção de cargo.", effectText: "Seu salário de passagem aumenta em 10% por 3 voltas.", action: (p) => {
      p.buffs.salaryBoost = 3;
      G.log(`${p.name} recebeu aumento salarial de 10% para as próximas 3 voltas.`);
    }},
  { id: 18, title: "Cartão com Cashback", type: "positive", icon: "💳", desc: "Uso inteligente de pontos e benefícios de compras.", effectText: "Receba R$ 200 de crédito de volta na conta.", action: (p) => {
      p.cash += 200;
      G.log(`${p.name} faturou R$ 200 de cashback do cartão.`);
    }},
  { id: 19, title: "Nova Oportunidade", type: "positive", icon: "🌟", desc: "Setor de tecnologia da bolsa em forte alta regulatória.", effectText: "Pode investir imediatamente em Ações com bônus de 25% de rendimento.", action: (p) => {
      p.buffs.marketOpportunity = 1;
      G.log(`${p.name} abriu oportunidade para investimento imediato com 25% de rendimento.`);
    }},
  { id: 20, title: "Herança Financeira", type: "positive", icon: "🎁", desc: "Divisão amigável de bens familiares recebida.", effectText: "Receba R$ 2.000 em dinheiro.", action: (p) => {
      p.cash += 2000;
      G.log(`${p.name} recebeu R$ 2.000 de herança.`);
    }},

  // Neutras (10)
  { id: 21, title: "Nova Regra do CMN", type: "neutral", icon: "⚖️", desc: "Conselho redefiniu a política monetária emergencial.", effectText: "Taxa Selic varia em +/- 2% aleatoriamente.", action: (p) => {
      let diff = Math.random() > 0.5 ? 0.02 : -0.02;
      G.selicRate = Math.max(0.04, Math.min(0.18, G.selicRate + diff));
      G.log(`CMN alterou a Selic. Nova taxa básica: ${(G.selicRate * 100).toFixed(1)}% a.a.`);
    }},
  { id: 22, title: "Mudança Regulamentar", type: "neutral", icon: "📝", desc: "CVM e SUSEP atualizaram regras de compliance das corretoras.", effectText: "Suas ações oscilam +/- 5% de valor.", action: (p) => {
      let factor = Math.random() > 0.5 ? 0.05 : -0.05;
      let change = Math.floor(p.stocks * factor);
      p.stocks += change;
      G.log(`CVM regras mudaram: Ações de ${p.name} variaram R$ ${change}.`);
    }},
  { id: 23, title: "Auditoria Preventiva", type: "neutral", icon: "👮", desc: "Auditoria anual padrão da Receita Federal.", effectText: "Nenhum custo, mas você perde o próximo turno organizando os dados.", action: (p) => {
      p.buffs.skipTurn = 1;
      G.log(`Auditoria preventiva: ${p.name} perderá o próximo turno.`);
    }},
  { id: 24, title: "Câmbio Flutuante", type: "neutral", icon: "💱", desc: "O dólar oscilou frente ao real, mas suas posições de hedge compensaram.", effectText: "Nenhuma perda ou ganho de capital líquido.", action: (p) => {
      G.log(`Hedge cambial ativado. Patrimônio de ${p.name} se manteve estável.`);
    }},
  { id: 25, title: "Nova Tecnologia Pix", type: "neutral", icon: "⚡", desc: "Banco Central lançou o Pix Automático de cobranças.", effectText: "Todos ganham isenção completa de tarifas por 1 rodada.", action: (p) => {
      G.players.forEach(pl => { pl.buffs.noFees = 1; });
      G.log("Nova tecnologia Pix: Tarifas suspensas para todos por 1 rodada.");
    }},
  { id: 26, title: "Mudança de Limite", type: "neutral", icon: "🔄", desc: "Score de crédito geral recalibrado pelos birôs de crédito.", effectText: "50% de chance de +/- R$ 1.000 no limite de cartão.", action: (p) => {
      let change = Math.random() > 0.5 ? 1000 : -1000;
      p.creditLimit = Math.max(0, p.creditLimit + change);
      G.log(`Limite de cartão de ${p.name} ajustado em R$ ${change}.`);
    }},
  { id: 27, title: "Revisão de Taxas", type: "neutral", icon: "📊", desc: "Bancos renegociaram tarifas administrativas gerais.", effectText: "Tarifas de manutenção ajustadas.", action: (p) => {
      G.log("Tarifas de manutenção bancária revisadas sem impactos de curto prazo.");
    }},
  { id: 28, title: "Oscilação de Mercado", type: "neutral", icon: "📉", desc: "Tensões políticas globais causaram nervosismo na Bolsa de Valores.", effectText: "Suas ações variam +/- 10% (sorteado na hora).", action: (p) => {
      let change = Math.random() > 0.5 ? 0.10 : -0.10;
      let val = Math.floor(p.stocks * change);
      p.stocks += val;
      G.log(`Bolsa flutuou: Investimentos de ${p.name} variaram R$ ${val}.`);
    }},
  { id: 29, title: "Política de Crédito", type: "neutral", icon: "🏛️", desc: "Banco Central alterou os depósitos compulsórios bancários.", effectText: "Novos empréstimos congelados por 1 rodada.", action: (p) => {
      G.players.forEach(pl => { pl.buffs.loanFreeze = 1; });
      G.log("Banco Central congelou a tomada de novos empréstimos por 1 rodada.");
    }},
  { id: 30, title: "Mudança na Previdência", type: "neutral", icon: "👴", desc: "Previc mudou as alíquotas fiscais de fundos fechados.", effectText: "Sem efeitos em caixa no momento.", action: (p) => {
      G.log("Regulamentos de previdência alterados. Sem impacto no caixa atual.");
    }}
];

// INICIALIZAÇÃO E BINDINGS DO DOM
document.addEventListener("DOMContentLoaded", () => {
  setupInitialUI();
  bindEvents();
});

// CONFIGURAÇÃO DA TELA INICIAL
function setupInitialUI() {
  const playersConfig = document.getElementById("players-config");
  const count = parseInt(document.querySelector(".btn-count.active").dataset.count);
  renderPlayerConfigFields(count);
}

function renderPlayerConfigFields(count) {
  const container = document.getElementById("players-config");
  container.innerHTML = "";
  for (let i = 1; i <= count; i++) {
    const card = document.createElement("div");
    card.className = `player-config-card active-p${i}`;
    card.innerHTML = `
      <div class="player-header">
        <span>Jogador ${i}</span>
        <span class="token token-p${i}" style="position:static; display:inline-block;"></span>
      </div>
      <input type="text" class="input-name" placeholder="Nome do Jogador" value="Jogador ${i}">
      <select class="profile-select">
        <option value="traballador" selected>Trabalhador Assalariado</option>
        <option value="empresario">Empresário</option>
        <option value="conservador">Investidor Conservador</option>
        <option value="arrojado">Investidor Arrojado</option>
      </select>
      <div class="profile-desc">${PROFILES.traballador.desc}</div>
    `;
    
    // Atualiza a descrição do perfil selecionado em tempo real
    card.querySelector(".profile-select").addEventListener("change", (e) => {
      card.querySelector(".profile-desc").innerText = PROFILES[e.target.value].desc;
    });
    container.appendChild(card);
  }
}

// BIND DE EVENTOS GERAIS
function bindEvents() {
  // Alteração do número de jogadores
  document.querySelectorAll(".btn-count").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".btn-count").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      renderPlayerConfigFields(parseInt(e.target.dataset.count));
    });
  });

  // Iniciar Jogo
  document.getElementById("btn-start-game").addEventListener("click", () => {
    startGame();
  });

  // Rolagem de Dado
  document.getElementById("dice").addEventListener("click", () => {
    if (!G.turnActive) {
      rollDice();
    }
  });

  // Modal Botão Fechar genérico
  document.getElementById("btn-house-close").addEventListener("click", () => {
    closeModal();
    nextTurn();
  });

  // Cancelar Pagamento
  document.getElementById("btn-cancel-payment").addEventListener("click", () => {
    closeModal();
    G.log(`${G.players[G.currentPlayerIndex].name} cancelou a compra.`);
    nextTurn();
  });

  // Reiniciar Jogo
  document.getElementById("btn-restart").addEventListener("click", () => {
    location.reload();
  });
}

// INICIAR A PARTIDA
function startGame() {
  const cards = document.querySelectorAll(".player-config-card");
  G.players = [];
  
  cards.forEach((card, idx) => {
    const name = card.querySelector(".input-name").value.trim() || `Jogador ${idx + 1}`;
    const profileKey = card.querySelector(".profile-select").value;
    
    G.players.push({
      id: idx + 1,
      name: name,
      profile: profileKey,
      profileName: PROFILES[profileKey].name,
      cash: 10000,
      creditLimit: 2000,
      debt: 0,
      stocks: 0,
      bonds: 0,
      pendingCardBill: 0,
      position: 0,
      score: 100, // Score inicial
      isBankrupt: false,
      bankLicense: false, // Especial empresário
      ownedHouses: [],
      buffs: {
        salaryReduction: 0,
        salaryBoost: 0,
        bankStrike: 0,
        skipTurn: 0,
        noFees: 0,
        loanFreeze: 0,
        marketOpportunity: 0,
        ipoBonus: 0
      }
    });
  });

  G.currentPlayerIndex = 0;
  G.selicRate = 0.10;
  G.creditInterestRate = 0.35;
  G.logs = [];
  G.turnActive = false;

  G.log("A partida começou! Rolo do dado habilitado para " + G.players[0].name);

  // Renderizar o tabuleiro HTML
  buildBoardUI();
  
  // Atualizar painéis
  updateSidebarUI();
  updateBoardCenterRates();

  // Transição de tela
  document.getElementById("setup-screen").classList.add("hidden");
  document.getElementById("game-screen").classList.remove("hidden");
}

// GERAÇÃO DO TABULEIRO DINÂMICO
function buildBoardUI() {
  const board = document.getElementById("board");
  
  // Limpar casas existentes, exceto o centro
  const cells = board.querySelectorAll(".board-cell");
  cells.forEach(c => c.remove());

  BOARD_SPACES.forEach((space) => {
    const cell = document.createElement("div");
    cell.className = `board-cell cell-${space.id} type-${space.type}`;
    cell.id = `cell-${space.id}`;
    
    let rentInfo = "";
    if (space.cost) {
      rentInfo = `<div style="font-size: 0.6rem; color: var(--neon-blue); margin-top:2px;">R$ ${space.cost}</div>`;
    }

    cell.innerHTML = `
      <div class="cell-header">
        <span>#${space.id}</span>
        <span class="cell-type" style="font-size: 0.55rem; text-transform: uppercase;">${space.type}</span>
      </div>
      <div class="cell-icon">${space.icon}</div>
      <div class="cell-name" title="${space.name}">${space.name}</div>
      <div id="cell-owner-${space.id}" class="cell-owner-tag hidden"></div>
      ${rentInfo}
      <div class="tokens-container" id="tokens-space-${space.id}"></div>
    `;
    
    // Adiciona evento de clique para explicar a casa a qualquer momento
    cell.addEventListener("click", () => {
      explainHouseStatic(space);
    });

    board.appendChild(cell);
  });

  drawPlayerTokens();
}

// DESENHO DOS PEÕES
function drawPlayerTokens() {
  // Limpa todos os contêineres de peão
  BOARD_SPACES.forEach(space => {
    document.getElementById(`tokens-space-${space.id}`).innerHTML = "";
  });

  // Adiciona os peões nas respectivas posições
  G.players.forEach(p => {
    if (!p.isBankrupt) {
      const container = document.getElementById(`tokens-space-${p.position}`);
      if (container) {
        const token = document.createElement("span");
        token.className = `token token-p${p.id}`;
        token.title = p.name;
        container.appendChild(token);
      }
    }
  });
}

// ROLAGEM DE DADO
function rollDice() {
  G.turnActive = true;
  const diceElement = document.getElementById("dice");
  diceElement.classList.add("rolling");
  
  // Efeito sonoro sintetizado (opcional/Web Audio API)
  playAudioBeep(600, 100);

  setTimeout(() => {
    const diceRoll = Math.floor(Math.random() * 6) + 1;
    diceElement.classList.remove("rolling");
    
    const diceFaces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
    diceElement.querySelector(".dice-value").innerText = diceFaces[diceRoll - 1];
    
    G.log(`${G.players[G.currentPlayerIndex].name} rolou o dado: **${diceRoll}**.`);
    moveCurrentPlayer(diceRoll);
  }, 1000);
}

// MOVIMENTAÇÃO DO JOGADOR
function moveCurrentPlayer(steps) {
  const player = G.players[G.currentPlayerIndex];
  let oldPos = player.position;
  let newPos = (oldPos + steps) % 20;

  // Detecção de volta completa (passou pelo CMN em 0)
  if (newPos < oldPos || (oldPos + steps >= 20)) {
    // Passou pelo início
    executePassThroughCmn(player);
  }

  // Animação passo a passo
  let currentStep = oldPos;
  const interval = setInterval(() => {
    currentStep = (currentStep + 1) % 20;
    player.position = currentStep;
    drawPlayerTokens();
    
    if (currentStep === newPos) {
      clearInterval(interval);
      // Jogador pousou na casa
      landOnHouse(newPos);
    }
  }, 200);
}

// PASSAGEM PELO CMN (SALÁRIO + NOVA REGRA REGULATÓRIA)
function executePassThroughCmn(player) {
  // Calcular salário
  let salary = PROFILES[player.profile].baseSalary;
  
  // Verificar buffs
  if (player.buffs.salaryReduction > 0) {
    salary = Math.floor(salary * 0.80);
    player.buffs.salaryReduction--;
    G.log(`Alerta: Salário de ${player.name} reduzido em 20% devido à inflação alta.`);
  }
  
  if (player.buffs.salaryBoost > 0) {
    salary = Math.floor(salary * 1.10);
    player.buffs.salaryBoost--;
    G.log(`Bônus: Salário de ${player.name} acrescido de 10% por produtividade.`);
  }

  player.cash += salary;
  G.log(`**CMN**: ${player.name} completou uma volta! Recebeu salário de R$ ${salary}.`);

  // Pagar Fatura pendente de Cartão de Crédito automaticamente se tiver saldo
  if (player.pendingCardBill > 0) {
    if (player.cash >= player.pendingCardBill) {
      player.cash -= player.pendingCardBill;
      G.log(`${player.name} quitou sua fatura mensal do cartão de R$ ${player.pendingCardBill}.`);
      player.pendingCardBill = 0;
    } else {
      // Entra no rotativo (juros de 35% imediatos)
      let unpaid = player.pendingCardBill;
      let interest = Math.floor(unpaid * G.creditInterestRate);
      player.debt += (unpaid + interest);
      player.pendingCardBill = 0;
      G.log(`⚠️ **Rotativo do Cartão**: ${player.name} não tinha saldo para pagar a fatura de R$ ${unpaid}. O valor foi financiado com juros de 35% (R$ ${interest}) e somado à dívida.`);
    }
  }

  // Rodar juros de empréstimo geral (se houver dívida ativa)
  if (player.debt > 0) {
    let debtInterest = Math.floor(player.debt * (G.selicRate + 0.05)); // Selic + 5%
    player.debt += debtInterest;
    G.log(`⚠️ **Juros de Empréstimo**: A dívida ativa de ${player.name} aumentou R$ ${debtInterest} (Selic + 5%).`);
  }

  // Rende Títulos Públicos e Ações se houver
  if (player.bonds > 0) {
    let yieldRate = G.selicRate;
    if (player.profile === "conservador") {
      yieldRate += 0.05; // +5% conservador
    }
    let earnings = Math.floor(player.bonds * yieldRate);
    player.cash += earnings;
    G.log(`📈 **Tesouro Direto**: Os títulos públicos de ${player.name} renderam R$ ${earnings}.`);
  }

  if (player.stocks > 0) {
    let yieldRate = 0.08; // Base 8%
    if (player.profile === "arrojado") yieldRate += 0.10; // +10% arrojado
    if (player.buffs.ipoBonus > 0) {
      yieldRate += 0.20;
      player.buffs.ipoBonus--;
    }
    
    // Flutuação aleatória de mercado
    let marketFluctuation = Math.random() * 0.16 - 0.08; // -8% a +8%
    let totalYield = yieldRate + marketFluctuation;
    
    let earnings = Math.floor(player.stocks * totalYield);
    if (earnings >= 0) {
      player.cash += earnings;
      G.log(`📊 **Bolsa de Valores**: As ações de ${player.name} renderam dividendos de R$ ${earnings}.`);
    } else {
      player.cash = Math.max(0, player.cash + earnings);
      G.log(`📉 **Bolsa de Valores**: As ações de ${player.name} sofreram desvalorização de R$ ${Math.abs(earnings)}.`);
    }
  }

  // Sorteio de Nova Regra Regulatória do CMN (Global)
  triggerCmnGlobalRule();
  
  // Atualiza score
  recalculateCreditScore(player);
}

// SORTEIO DE REGRA DO CMN
function triggerCmnGlobalRule() {
  const rules = [
    { text: "Selic sobe 2 pontos", action: () => { G.selicRate = Math.min(0.18, G.selicRate + 0.02); } },
    { text: "Selic cai 2 pontos", action: () => { G.selicRate = Math.max(0.04, G.selicRate - 0.02); } },
    { text: "Limite de crédito geral reduzido em R$ 1.000", action: () => { G.players.forEach(p => p.creditLimit = Math.max(0, p.creditLimit - 1000)); } },
    { text: "Limite de crédito geral aumentado em R$ 1.000", action: () => { G.players.forEach(p => p.creditLimit += 1000); } },
    { text: "Auditoria global da CVM: taxas de corretagem sobem 5%", action: () => { G.log("CVM aumentou taxas administrativas sobre ações."); } }
  ];

  const rule = rules[Math.floor(Math.random() * rules.length)];
  rule.action();
  
  // Pop-up visual do CMN
  showCmnPopup(rule.text);
  updateBoardCenterRates();
}

function showCmnPopup(text) {
  const modalContainer = document.getElementById("modal-container");
  const houseModal = document.getElementById("house-modal");
  
  document.getElementById("house-modal-icon").innerText = "🏛️";
  document.getElementById("house-modal-title").innerText = "CMN - Conselho Monetário Nacional";
  document.getElementById("house-modal-desc").innerHTML = `
    <div style="background: rgba(213, 0, 249, 0.1); border: 1px solid var(--neon-purple); padding:12px; border-radius:10px; margin-bottom:10px;">
      <strong>Nova Regra Macroeconômica Aplicada:</strong><br>
      <span style="font-size:1.1rem; color: var(--neon-purple);">${text}</span>
    </div>
    <p>O CMN altera regras para controlar a inflação e regular o crédito do país.</p>
  `;
  document.getElementById("house-modal-action-content").innerHTML = "";
  
  document.getElementById("btn-house-action").classList.add("hidden");
  document.getElementById("btn-house-close").innerText = "Entendi";

  modalContainer.classList.remove("hidden");
  houseModal.classList.remove("hidden");
}

// POUSAR NA CASA
function landOnHouse(houseIndex) {
  const space = BOARD_SPACES[houseIndex];
  const player = G.players[G.currentPlayerIndex];

  // Se o jogador estiver sob efeito de "Auditoria preventiva"
  if (player.buffs.skipTurn > 0) {
    player.buffs.skipTurn--;
    G.log(`${player.name} perdeu a rodada devido à auditoria preventiva.`);
    nextTurn();
    return;
  }

  // Tratar casa de compra
  if (space.type === "buy" || space.type === "infra" || space.id === 18) {
    handlePurchaseHouse(space, player);
  } else if (space.type === "event") {
    handleEventHouse(player);
  } else {
    handleSpecialHouse(space, player);
  }
}

// TRATAMENTO DE COMPRA DE CASAS
function handlePurchaseHouse(space, player) {
  // Verificar quem é o dono
  const ownerId = getHouseOwner(space.id);

  if (ownerId && ownerId !== player.id) {
    // Pagar Aluguel/Tarifa ao dono
    const owner = G.players.find(p => p.id === ownerId);
    let rent = space.rent;
    
    // Se for Abrir Banco, aluguel é maior
    if (space.id === 18) rent = 1500;

    payCashOrIncreaseDebt(player, rent);
    owner.cash += rent;
    
    G.log(`Tarifa Bancária: ${player.name} pagou R$ ${rent} para ${owner.name} por utilizar ${space.name}.`);
    
    // Mostrar modal informativo
    showInfoModal(space.icon, space.name, `Esta propriedade pertence a <strong>${owner.name}</strong>.<br>Você utilizou os serviços dela e pagou uma tarifa de <strong>R$ ${rent}</strong>.`);
  } else if (ownerId === player.id) {
    // Jogador já é dono
    showInfoModal(space.icon, space.name, `Você é o proprietário desta casa! Sinta-se em casa. Nenhum custo cobrado.`);
  } else {
    // Casa livre para compra!
    // Verificar se pode comprar
    if (space.id === 18) {
      // Banco exige capital + licença
      let wealth = calculateWealth(player);
      if (wealth < 20000) {
        showInfoModal(space.icon, space.name, `Para fundar um Banco, você precisa de no mínimo **R$ 20.000** em patrimônio total (Atualmente: R$ ${wealth}). Continue poupando!`);
        return;
      }
      if (player.profile !== "empresario" && !player.bankLicense) {
        showInfoModal(space.icon, space.name, `Para fundar um Banco, você precisa de uma Autorização/Licença do Banco Central. Você pode obter esta licença nas casas de fiscalização ou cartas.`);
        return;
      }
    }

    // Perguntar se deseja comprar
    showPurchaseProposal(space, player);
  }
}

// POPUP DE CONFIRMAÇÃO DE COMPRA E ESCOLHA DE MEIO DE PAGAMENTO
function showPurchaseProposal(space, player) {
  G.activeProposal = { space, player };

  const modalContainer = document.getElementById("modal-container");
  const payModal = document.getElementById("payment-modal");
  
  document.getElementById("pay-item-name").innerText = space.name;
  document.getElementById("pay-item-cost").innerText = `R$ ${space.cost.toLocaleString('pt-BR')}`;
  
  // Habilitar ou desabilitar botões conforme o caixa/limite do jogador
  const pixBtn = document.querySelector('[data-method="pix"]');
  const debitBtn = document.querySelector('[data-method="debit"]');
  const creditBtn = document.querySelector('[data-method="credit"]');
  const creditInstallmentsBtn = document.querySelector('[data-method="credit_installments"]');
  const cashBtn = document.querySelector('[data-method="cash"]');
  
  // Reset active classes
  document.querySelectorAll(".payment-btn").forEach(btn => btn.classList.remove("active"));
  document.getElementById("btn-confirm-payment").disabled = true;

  // Pix/Débito exige saldo em conta
  pixBtn.disabled = player.cash < space.cost;
  debitBtn.disabled = player.cash < space.cost;
  cashBtn.disabled = player.cash < space.cost;

  // Limite de Crédito
  creditBtn.disabled = (player.creditLimit - player.pendingCardBill) < space.cost;
  creditInstallmentsBtn.disabled = (player.creditLimit - player.pendingCardBill) < space.cost;

  // Bind clicks nos botões de pagamento
  document.querySelectorAll(".payment-btn").forEach(btn => {
    btn.onclick = (e) => {
      document.querySelectorAll(".payment-btn").forEach(b => b.classList.remove("active"));
      const target = e.currentTarget;
      target.classList.add("active");
      document.getElementById("btn-confirm-payment").disabled = false;
      G.activeProposal.method = target.dataset.method;
    };
  });

  // Bind de Confirmação
  document.getElementById("btn-confirm-payment").onclick = () => {
    executePurchase();
  };

  modalContainer.classList.remove("hidden");
  payModal.classList.remove("hidden");
}

// EXECUÇÃO DA COMPRA FINANCEIRA
function executePurchase() {
  const { space, player, method } = G.activeProposal;
  let cost = space.cost;

  if (method === "pix" || method === "debit" || method === "cash") {
    player.cash -= cost;
    G.log(`${player.name} comprou ${space.name} por R$ ${cost} usando ${method.toUpperCase()}.`);
  } else if (method === "credit") {
    player.pendingCardBill += cost;
    G.log(`${player.name} comprou ${space.name} por R$ ${cost} no Crédito à Vista (pendente na fatura).`);
  } else if (method === "credit_installments") {
    // Com juros de 12% a.a. totalizando 12% adicionais no parcelamento do jogo
    let totalCost = Math.floor(cost * 1.12);
    player.pendingCardBill += totalCost;
    G.log(`${player.name} comprou ${space.name} parcelado com juros de 12%. Valor total da fatura: R$ ${totalCost}.`);
  }

  // Adicionar propriedade ao jogador
  player.ownedHouses.push(space.id);
  
  // Atualizar visual da casa
  const ownerTag = document.getElementById(`cell-owner-${space.id}`);
  ownerTag.innerText = player.name.substring(0, 8);
  ownerTag.className = `cell-owner-tag token-p${player.id}`;
  ownerTag.classList.remove("hidden");

  // Re-calcular score
  recalculateCreditScore(player);
  
  closeModal();
  checkVictoryCondition();
  nextTurn();
}

// CASA DE SORTE OU REVÉS (CARTAS)
function handleEventHouse(player) {
  // Sortear carta aleatória
  const cardIndex = Math.floor(Math.random() * CARDS_DECK.length);
  const card = CARDS_DECK[cardIndex];

  const modalOverlay = document.getElementById("modal-container");
  const cardModal = document.getElementById("card-modal");
  const cardElement = document.getElementById("event-card-element");
  
  // Atualizar dados da frente da carta
  const cardFront = document.getElementById("event-card-front");
  cardFront.className = `card-face card-front ${card.type}`;
  
  document.getElementById("card-badge").innerText = card.type === "positive" ? "Sorte" : (card.type === "negative" ? "Revés" : "Neutro");
  document.getElementById("card-number").innerText = `#${card.id}`;
  document.getElementById("card-icon").innerText = card.icon;
  document.getElementById("card-title").innerText = card.title;
  document.getElementById("card-desc").innerText = card.desc;
  document.getElementById("card-effect").innerText = card.effectText;

  // Reset do flip
  cardElement.classList.remove("flipped");
  
  modalOverlay.classList.remove("hidden");
  cardModal.classList.remove("hidden");

  // Gatilho de animação do flip
  setTimeout(() => {
    cardElement.classList.add("flipped");
    playAudioBeep(800, 200);
  }, 300);

  // Ação de confirmar
  document.getElementById("btn-card-ok").onclick = () => {
    card.action(player);
    recalculateCreditScore(player);
    closeModal();
    checkVictoryCondition();
    nextTurn();
  };
}

// MECÂNICA DE CASAS ESPECIAIS (CMN, CORRETORA, BANCOS, ETC)
function handleSpecialHouse(space, player) {
  const modalContainer = document.getElementById("modal-container");
  const houseModal = document.getElementById("house-modal");

  document.getElementById("house-modal-icon").innerText = space.icon;
  document.getElementById("house-modal-title").innerText = space.name;
  
  let bodyContent = `<p>${space.description}</p>`;
  let actionContent = "";
  
  // Remover ocultamento do botão principal de ação
  const actBtn = document.getElementById("btn-house-action");
  actBtn.classList.remove("hidden");
  actBtn.innerText = "Confirmar";
  
  // Customização da ação conforme a casa
  if (space.id === 1) { // Banco Comercial (Investimento/Empréstimo)
    if (player.buffs.bankStrike > 0) {
      bodyContent += `<p style="color:var(--neon-red); margin-top:10px;">⚠️ O sistema bancário está em greve para você. Operações indisponíveis.</p>`;
      actBtn.classList.add("hidden");
    } else {
      actionContent = `
        <div class="bank-option-group">
          <div class="bank-opt-card" id="opt-deposit">
            <div class="bank-opt-title">Depositar Poupança</div>
            <div class="bank-opt-desc">Rende Selic (${(G.selicRate*100).toFixed(0)}%) por volta.</div>
          </div>
          <div class="bank-opt-card" id="opt-loan">
            <div class="bank-opt-title">Tomar Empréstimo</div>
            <div class="bank-opt-desc">Juros de ${(G.selicRate*100 + 5).toFixed(0)}% por volta. Máx R$ 5k.</div>
          </div>
        </div>
        <div id="bank-input-area" class="hidden" style="margin-top:15px;">
          <label style="font-size:0.75rem; color:var(--text-muted);" id="bank-input-label">Valor</label>
          <input type="number" id="bank-value-input" class="input-name" style="margin-top:5px;" min="100" step="100">
          <div id="bank-err" style="color:var(--neon-red); font-size:0.75rem;"></div>
        </div>
      `;
    }
  } 
  else if (space.id === 3) { // Corretora (Ações)
    if (player.buffs.bankStrike > 0) {
      bodyContent += `<p style="color:var(--neon-red); margin-top:10px;">⚠️ Greve na corretora. Operações indisponíveis.</p>`;
      actBtn.classList.add("hidden");
    } else {
      let extraText = player.profile === "arrojado" ? "<br><span style='color:var(--neon-green);'>Bônus de Perfil: +10% de ganho!</span>" : "";
      actionContent = `
        <p style="margin-top:10px; font-size:0.85rem;">Insira o valor que deseja investir em Ações da Bolsa de Valores (Mínimo R$ 500). ${extraText}</p>
        <div style="margin-top:10px;">
          <input type="number" id="stock-value-input" class="input-name" min="500" step="500" value="1000">
          <div id="stock-err" style="color:var(--neon-red); font-size:0.75rem;"></div>
        </div>
      `;
    }
  }
  else if (space.id === 4) { // Trabalhar Financeiramente
    actionContent = `
      <p style="margin-top:10px;">Você recebeu uma bonificação de **R$ 500**. Escolha como usar:</p>
      <div class="bank-option-group">
        <div class="bank-opt-card active" id="opt-work-save">
          <div class="bank-opt-title">Poupar e Investir</div>
          <div class="bank-opt-desc">Guarda os R$ 500 na carteira. (+10 Score)</div>
        </div>
        <div class="bank-opt-card" id="opt-work-consume">
          <div class="bank-opt-title">Gastar em Consumo</div>
          <div class="bank-opt-desc">Gasta R$ 300 em lazer imediatamente. (+5 Score)</div>
        </div>
      </div>
    `;
    G.activeProposal = { choice: "save" };
  }
  else if (space.id === 5) { // Pix (SPI)
    // Listar jogadores ativos para transferência
    let options = G.players
      .filter(p => p.id !== player.id && !p.isBankrupt)
      .map(p => `<option value="${p.id}">${p.name}</option>`)
      .join("");
      
    actionContent = `
      <p style="margin-top:10px;">Transfira valores instantaneamente e sem taxas para outro jogador (Máx R$ 2.000).</p>
      <div style="margin-top:10px; display:flex; gap:10px;">
        <select id="pix-target-select" class="profile-select" style="flex:1;">
          ${options || '<option disabled>Nenhum outro jogador ativo</option>'}
        </select>
        <input type="number" id="pix-value-input" class="input-name" style="flex:1; margin-bottom:0;" min="100" max="2000" placeholder="Valor (R$)">
      </div>
      <div id="pix-err" style="color:var(--neon-red); font-size:0.75rem; margin-top:5px;"></div>
    `;
  }
  else if (space.id === 8) { // Arranjos de Pagamento
    bodyContent += `<p style="color:var(--neon-orange); margin-top:10px;">⚠️ **Pagamento Obrigatório**: Fatura de consumo de R$ 500 lançada no seu Cartão de Crédito.</p>`;
    actBtn.innerText = "Pagar com Cartão";
  }
  else if (space.id === 9) { // Quem Fiscaliza
    let isIrregular = player.debt > 5000 || (player.profile === "empresario" && Math.random() > 0.5);
    if (isIrregular) {
      bodyContent += `<p style="color:var(--neon-red); margin-top:10px;">⚠️ **Irregularidade Encontrada**: Sua dívida está muito alta ou sua firma de empresário falhou nas auditorias. Multa de R$ 500 aplicada.</p>`;
      player.score = Math.max(0, player.score - 15);
      G.activeProposal = { penalty: 500 };
    } else {
      bodyContent += `<p style="color:var(--neon-green); margin-top:10px;">✅ **Ficha Limpa**: Parabéns! Suas contas estão em conformidade e você obteve a Licença Bancária do Banco Central.</p>`;
      player.bankLicense = true;
      player.score = Math.min(100, player.score + 10);
      G.activeProposal = { penalty: 0 };
    }
  }
  else if (space.id === 10) { // CIP (Boletos)
    let taxRefund = 300;
    bodyContent += `<p style="color:var(--neon-green); margin-top:10px;">💵 Você recebeu uma restituição fiscal de **R$ 300** processada pela Câmara de Liquidação.</p>`;
    player.cash += taxRefund;
    G.log(`${player.name} recebeu R$ 300 de restituição fiscal da CIP.`);
  }
  else if (space.id === 12) { // Taxas Bancárias
    bodyContent += `<p style="color:var(--neon-red); margin-top:10px;">⚠️ Débito de tarifa mensal de manutenção de conta de R$ 100.</p>`;
    actBtn.innerText = "Pagar Tarifa";
  }
  else if (space.id === 13) { // Quem Dá as Taxas
    let diff = Math.random() > 0.5 ? 0.02 : -0.02;
    G.selicRate = Math.max(0.04, Math.min(0.18, G.selicRate + diff));
    bodyContent += `<p style="color:var(--neon-blue); margin-top:10px;">🔨 O Copom ajustou a Selic para **${(G.selicRate * 100).toFixed(1)}% a.a.** devido às oscilações inflacionárias do trimestre.</p>`;
    updateBoardCenterRates();
  }
  else if (space.id === 14) { // Engrenagem Financeira
    actionContent = `
      <p style="margin-top:10px;">Escolha qual mercado você quer operar nesta engrenagem:</p>
      <div class="bank-option-group">
        <div class="bank-opt-card active" id="opt-eng-credit">
          <div class="bank-opt-title">Crédito</div>
          <div class="bank-opt-desc">Ganha +R$ 1.000 de limite de cartão.</div>
        </div>
        <div class="bank-opt-card" id="opt-eng-monetario">
          <div class="bank-opt-title">Monetário</div>
          <div class="bank-opt-desc">50% chance ganhar R$ 500 ou perder R$ 300.</div>
        </div>
      </div>
    `;
    G.activeProposal = { choice: "credit" };
  }
  else if (space.id === 16) { // Quem Dá Limite
    let diff = Math.random() > 0.5 ? 2000 : -2000;
    let oldLimit = player.creditLimit;
    player.creditLimit = Math.max(0, player.creditLimit + diff);
    bodyContent += `<p style="color:var(--neon-blue); margin-top:10px;">Os birôs de crédito analisaram suas últimas voltas. Seu limite de crédito foi alterado de R$ ${oldLimit} para **R$ ${player.creditLimit}**.</p>`;
  }
  else if (space.id === 17) { // Juros do Cartão de Crédito
    if (player.pendingCardBill > 0) {
      let interest = Math.floor(player.pendingCardBill * G.creditInterestRate);
      player.debt += (player.pendingCardBill + interest);
      bodyContent += `<p style="color:var(--neon-red); margin-top:10px;">⚠️ **Rotativo Ativado**: Você possuía R$ ${player.pendingCardBill} de faturas em aberto. Elas foram financiadas a juros de 35% (R$ ${interest}) e lançadas na sua Dívida Acumulada.</p>`;
      player.pendingCardBill = 0;
    } else {
      bodyContent += `<p style="color:var(--neon-green); margin-top:10px;">✅ Sem faturas pendentes. Você evitou os juros altos do rotativo!</p>`;
    }
  }
  else if (space.id === 19) { // STR
    let isBankOwner = player.ownedHouses.includes(18);
    if (!isBankOwner) {
      bodyContent += `<p style="color:var(--neon-red); margin-top:10px;">⚠️ Acesso Negado: A liquidação em tempo real do STR é restrita aos donos de Banco.</p>`;
      actBtn.classList.add("hidden");
    } else if (player.debt === 0) {
      bodyContent += `<p style="color:var(--neon-green); margin-top:10px;">Você não possui dívidas no momento para liquidar.</p>`;
      actBtn.classList.add("hidden");
    } else {
      let discountAmount = Math.floor(player.debt * 0.20);
      bodyContent += `<p style="color:var(--neon-green); margin-top:10px;">Como dono do banco, você pode usar o STR para liquidar sua dívida com 20% de desconto (Você economizará R$ ${discountAmount}).</p>`;
      G.activeProposal = { debtLiquidation: discountAmount };
    }
  }

  document.getElementById("house-modal-desc").innerHTML = bodyContent;
  
  const actionContentContainer = document.getElementById("house-modal-action-content");
  actionContentContainer.innerHTML = actionContent;

  // Habilitar cliques interativos nos mini cartões de ação
  if (space.id === 1) { // Banco Comercial (Deposit / Loan)
    const optDeposit = document.getElementById("opt-deposit");
    const optLoan = document.getElementById("opt-loan");
    const bankInput = document.getElementById("bank-input-area");
    const bankInputLabel = document.getElementById("bank-input-label");

    optDeposit.onclick = () => {
      optDeposit.classList.add("active");
      optLoan.classList.remove("active");
      bankInput.classList.remove("hidden");
      bankInputLabel.innerText = "Valor para Depositar na Poupança (Selic):";
      G.activeProposal = { type: "deposit" };
    };

    optLoan.onclick = () => {
      optLoan.classList.add("active");
      optDeposit.classList.remove("active");
      bankInput.classList.remove("hidden");
      bankInputLabel.innerText = "Valor do Empréstimo a Tomar (Selic + 5%):";
      G.activeProposal = { type: "loan" };
    };
  }
  else if (space.id === 4) { // Trabalhar
    const optSave = document.getElementById("opt-work-save");
    const optConsume = document.getElementById("opt-work-consume");

    optSave.onclick = () => {
      optSave.classList.add("active");
      optConsume.classList.remove("active");
      G.activeProposal.choice = "save";
    };

    optConsume.onclick = () => {
      optConsume.classList.add("active");
      optSave.classList.remove("active");
      G.activeProposal.choice = "consume";
    };
  }
  else if (space.id === 14) { // Engrenagem
    const optCredit = document.getElementById("opt-eng-credit");
    const optMonetario = document.getElementById("opt-eng-monetario");

    optCredit.onclick = () => {
      optCredit.classList.add("active");
      optMonetario.classList.remove("active");
      G.activeProposal.choice = "credit";
    };

    optMonetario.onclick = () => {
      optMonetario.classList.add("active");
      optMonetaria.classList.remove("active");
      G.activeProposal.choice = "monetario";
    };
  }

  // Ação ao clicar em Confirmar
  actBtn.onclick = () => {
    executeSpecialAction(space.id, player);
  };

  modalContainer.classList.remove("hidden");
  houseModal.classList.remove("hidden");
}

// EXECUÇÃO DAS AÇÕES ESPECIAIS
function executeSpecialAction(spaceId, player) {
  if (spaceId === 1) { // Banco Comercial
    if (!G.activeProposal || !G.activeProposal.type) {
      document.getElementById("bank-err").innerText = "Selecione Depositar ou Tomar Empréstimo.";
      return;
    }
    const val = parseInt(document.getElementById("bank-value-input").value);
    if (isNaN(val) || val <= 0) {
      document.getElementById("bank-err").innerText = "Insira um valor válido.";
      return;
    }

    if (G.activeProposal.type === "deposit") {
      if (player.cash < val) {
        document.getElementById("bank-err").innerText = "Saldo em conta insuficiente.";
        return;
      }
      player.cash -= val;
      player.bonds += val; // Simulado como títulos sob taxa Selic
      G.log(`${player.name} depositou R$ ${val} na poupança Selic.`);
    } else if (G.activeProposal.type === "loan") {
      if (player.buffs.loanFreeze > 0) {
        document.getElementById("bank-err").innerText = "Empréstimos congelados pelo BC.";
        return;
      }
      let maxLoan = player.ownedHouses.includes(18) ? 8000 : 5000;
      if (val > maxLoan) {
        document.getElementById("bank-err").innerText = `Limite máximo de empréstimo: R$ ${maxLoan}`;
        return;
      }
      player.cash += val;
      player.debt += val;
      G.log(`${player.name} pegou R$ ${val} de empréstimo. Dívida aumentada.`);
    }
  }
  else if (spaceId === 3) { // Corretora (Ações)
    const val = parseInt(document.getElementById("stock-value-input").value);
    if (isNaN(val) || val < 500) {
      document.getElementById("stock-err").innerText = "Mínimo R$ 500.";
      return;
    }
    if (player.cash < val) {
      document.getElementById("stock-err").innerText = "Saldo em conta insuficiente.";
      return;
    }
    player.cash -= val;
    player.stocks += val;
    G.log(`${player.name} investiu R$ ${val} em Ações na Corretora.`);
  }
  else if (spaceId === 4) { // Trabalhar
    if (G.activeProposal.choice === "save") {
      player.cash += 500;
      player.score = Math.min(100, player.score + 10);
      G.log(`${player.name} poupou R$ 500 da bonificação de trabalho.`);
    } else {
      player.cash += 200; // Recebe 500 e gasta 300
      player.score = Math.min(100, player.score + 5);
      G.log(`${player.name} consumiu R$ 300 em lazer e poupou R$ 200.`);
    }
  }
  else if (spaceId === 5) { // Pix (SPI)
    const targetId = parseInt(document.getElementById("pix-target-select").value);
    const val = parseInt(document.getElementById("pix-value-input").value);
    if (isNaN(val) || val <= 0 || val > 2000) {
      document.getElementById("pix-err").innerText = "Valor deve ser entre R$ 1 e R$ 2.000.";
      return;
    }
    if (player.cash < val) {
      document.getElementById("pix-err").innerText = "Saldo insuficiente para o Pix.";
      return;
    }
    const targetPlayer = G.players.find(p => p.id === targetId);
    player.cash -= val;
    targetPlayer.cash += val;
    G.log(`Pix: ${player.name} transferiu R$ ${val} instantaneamente para ${targetPlayer.name}.`);
  }
  else if (spaceId === 8) { // Arranjos de Pagamento (Cartão)
    player.pendingCardBill += 500;
    G.log(`${player.name} pagou fatura de R$ 500 no cartão de crédito.`);
  }
  else if (spaceId === 9) { // Fiscalização
    if (G.activeProposal.penalty > 0) {
      payCashOrIncreaseDebt(player, G.activeProposal.penalty);
      G.log(`${player.name} pagou multa de R$ 500 da fiscalização.`);
    }
  }
  else if (spaceId === 12) { // Taxas
    payCashOrIncreaseDebt(player, 100);
    G.log(`${player.name} pagou R$ 100 de taxa de manutenção.`);
  }
  else if (spaceId === 14) { // Engrenagem
    if (G.activeProposal.choice === "credit") {
      player.creditLimit += 1000;
      G.log(`${player.name} aumentou seu limite de cartão em R$ 1.000 na engrenagem.`);
    } else {
      if (Math.random() > 0.5) {
        player.cash += 500;
        G.log(`Mercado Monetário: ${player.name} faturou R$ 500.`);
      } else {
        player.cash = Math.max(0, player.cash - 300);
        G.log(`Mercado Monetário: ${player.name} perdeu R$ 300.`);
      }
    }
  }
  else if (spaceId === 19) { // STR (Quitar dívida com desconto)
    if (G.activeProposal && G.activeProposal.debtLiquidation) {
      let discount = G.activeProposal.debtLiquidation;
      let costToPay = player.debt - discount;
      if (player.cash >= costToPay) {
        player.cash -= costToPay;
        player.debt = 0;
        G.log(`${player.name} liquidou toda sua dívida no STR com R$ ${discount} de desconto.`);
      } else {
        // Paga o que puder do caixa
        let payment = player.cash;
        player.cash = 0;
        player.debt -= Math.floor(payment * 1.20); // Multiplicador de desconto
        G.log(`${player.name} amortizou dívida no STR usando todo o caixa (R$ ${payment}).`);
      }
    }
  }

  recalculateCreditScore(player);
  closeModal();
  checkVictoryCondition();
  nextTurn();
}

// PRÓXIMO TURNO
function nextTurn() {
  G.activeProposal = null;

  // Reduzir buffs de rodadas dos jogadores ao final do turno
  const currentPlayer = G.players[G.currentPlayerIndex];
  for (let b in currentPlayer.buffs) {
    if (currentPlayer.buffs[b] > 0 && b !== 'salaryBoost' && b !== 'salaryReduction') {
      // Buffs que duram rodadas e não voltas (passagens CMN)
      currentPlayer.buffs[b]--;
    }
  }

  // Troca de índice
  let nextIdx = (G.currentPlayerIndex + 1) % G.players.length;
  
  // Pula jogadores falidos
  let attempts = 0;
  while (G.players[nextIdx].isBankrupt && attempts < G.players.length) {
    nextIdx = (nextIdx + 1) % G.players.length;
    attempts++;
  }

  G.currentPlayerIndex = nextIdx;
  G.turnActive = false;

  updateSidebarUI();

  // Verifica se todos faliram exceto 1
  let activeCount = G.players.filter(p => !p.isBankrupt).length;
  if (activeCount <= 1) {
    endGame("Sobrevivência: Todos os outros jogadores foram à falência!");
  } else {
    G.log("Vez de: **" + G.players[G.currentPlayerIndex].name + "**");
  }
}

// SCORE DE CRÉDITO DINÂMICO
function recalculateCreditScore(p) {
  let base = 100;
  // Dívidas reduzem drasticamente o score
  if (p.debt > 0) base -= Math.min(60, Math.floor(p.debt / 150));
  // Ter faturas atrasadas ou altas reduz score
  if (p.pendingCardBill > 3000) base -= 20;
  // Dinheiro e investimentos aumentam
  base += Math.min(20, Math.floor((p.cash + p.stocks + p.bonds) / 2000));
  
  p.score = Math.max(10, Math.min(100, base));
}

// HELPER FINANCEIRO: Pagar em dinheiro ou aumentar dívida se sem liquidez
function payCashOrIncreaseDebt(p, amount) {
  if (p.cash >= amount) {
    p.cash -= amount;
  } else {
    let diff = amount - p.cash;
    p.cash = 0;
    
    // Usar limite de cartão de crédito pendente primeiro
    let availableCredit = p.creditLimit - p.pendingCardBill;
    if (availableCredit >= diff) {
      p.pendingCardBill += diff;
      G.log(`${p.name} usou o crédito para pagar despesas pendentes.`);
    } else {
      p.pendingCardBill += availableCredit;
      let remaining = diff - availableCredit;
      
      // Lança o restante na Dívida Acumulada
      p.debt += remaining;
      G.log(`⚠️ Alerta: ${p.name} esgotou os recursos e o limite de crédito. R$ ${remaining} foi adicionado à Dívida Acumulada.`);
      
      // Checar se estourou dívida máxima
      if (p.debt > 15000) {
        liquidateAssetsForDebt(p);
      }
    }
  }
}

// LIQUIDAÇÃO COMPULSÓRIA DE BENS ANTES DA FALÊNCIA
function liquidateAssetsForDebt(p) {
  G.log(`🚨 Liquidação de Ativos: ${p.name} estourou o limite máximo de dívida de R$ 15.000. Iniciando venda de ativos.`);
  
  // 1. Resgatar Títulos Públicos
  if (p.bonds > 0) {
    let pay = Math.min(p.bonds, p.debt);
    p.bonds -= pay;
    p.debt -= pay;
    G.log(`Títulos de ${p.name} foram liquidados para amortizar R$ ${pay} da dívida.`);
  }

  // 2. Resgatar Ações (com 10% de desvalorização pela venda expressa)
  if (p.debt > 0 && p.stocks > 0) {
    let stockValue = Math.floor(p.stocks * 0.90);
    let pay = Math.min(stockValue, p.debt);
    p.stocks = Math.max(0, p.stocks - Math.floor(pay / 0.90));
    p.debt -= pay;
    G.log(`Ações de ${p.name} foram liquidadas para amortizar R$ ${pay} da dívida.`);
  }

  // 3. Vender Propriedades de volta ao tabuleiro (recebe 50% do custo)
  if (p.debt > 0 && p.ownedHouses.length > 0) {
    while (p.debt > 0 && p.ownedHouses.length > 0) {
      let spaceId = p.ownedHouses.pop();
      let space = BOARD_SPACES.find(s => s.id === spaceId);
      let returnVal = Math.floor(space.cost * 0.50);
      
      p.debt = Math.max(0, p.debt - returnVal);
      
      // Reset visual do dono no tabuleiro
      const ownerTag = document.getElementById(`cell-owner-${spaceId}`);
      ownerTag.className = "cell-owner-tag hidden";
      ownerTag.innerText = "";
      
      G.log(`Propriedade ${space.name} de ${p.name} foi vendida de volta ao mercado por R$ ${returnVal} (50% do valor de custo).`);
    }
  }

  // Se mesmo após liquidar tudo a dívida continuar > 15000 ou saldo negativo: Falência!
  if (p.debt > 15000) {
    p.isBankrupt = true;
    p.cash = 0;
    p.debt = 15000;
    p.stocks = 0;
    p.bonds = 0;
    p.ownedHouses = [];
    G.log(`💀 **Falência**: ${p.name} foi à falência devido a endividamento impagável!`);
    drawPlayerTokens();
  }
}

// CONDICIONAIS DE VITÓRIA
function checkVictoryCondition() {
  G.players.forEach(p => {
    if (!p.isBankrupt) {
      // Condição: 1 banco (18), 1 corretora (3) e pelo menos 2 infraestruturas (5, 7, 10, 19)
      let ownsBank = p.ownedHouses.includes(18);
      let ownsBroker = p.ownedHouses.includes(3);
      
      let infras = p.ownedHouses.filter(id => [5, 7, 10, 19].includes(id));
      
      if (ownsBank && ownsBroker && infras.length >= 2) {
        endGame(`Monopólio Financeiro: ${p.name} comprou o sistema financeiro nacional! (Controla 1 Banco, 1 Corretora e as Infraestruturas de suporte: ${infras.map(id => BOARD_SPACES[id].name).join(", ")}).`);
      }
    }
  });
}

// FIM DE JOGO
function endGame(reason) {
  document.getElementById("victory-reason").innerText = reason;
  
  // Ordenar ranking por Patrimônio Líquido desc (ativos - dividas)
  let ranking = [...G.players].sort((a, b) => {
    if (a.isBankrupt && !b.isBankrupt) return 1;
    if (!a.isBankrupt && b.isBankrupt) return -1;
    return calculateWealth(b) - calculateWealth(a);
  });

  const list = document.getElementById("ranking-list");
  list.innerHTML = "";

  ranking.forEach((p, idx) => {
    const card = document.createElement("div");
    card.className = `ranking-card ${idx === 0 && !p.isBankrupt ? 'rank-1' : ''}`;
    
    let wealthText = p.isBankrupt ? "FALIDO" : `R$ ${calculateWealth(p).toLocaleString('pt-BR')}`;
    let scoreLetter = getScoreLetter(p.score);

    card.innerHTML = `
      <div class="ranking-pos">#${idx + 1}</div>
      <div class="ranking-details">
        <div class="ranking-name">${p.name} ${p.isBankrupt ? '💀' : ''}</div>
        <div class="ranking-profile">${p.profileName}</div>
      </div>
      <div class="ranking-stats">
        <div class="ranking-wealth">${wealthText}</div>
        <div class="ranking-score">Saúde: Score ${p.score} (${scoreLetter})</div>
      </div>
    `;
    list.appendChild(card);
  });

  document.getElementById("game-screen").classList.add("hidden");
  document.getElementById("end-screen").classList.remove("hidden");
}

// UTILS E HELPERS
function calculateWealth(p) {
  if (p.isBankrupt) return 0;
  let houseAssets = p.ownedHouses.reduce((sum, id) => {
    let space = BOARD_SPACES.find(s => s.id === id);
    return sum + (space ? space.cost : 0);
  }, 0);
  return (p.cash + p.stocks + p.bonds + houseAssets) - (p.debt + p.pendingCardBill);
}

function getScoreLetter(score) {
  if (score >= 85) return "A - Excelente";
  if (score >= 65) return "B - Boa";
  if (score >= 40) return "C - Regular";
  return "D - Crítica";
}

function getHouseOwner(spaceId) {
  const owner = G.players.find(p => p.ownedHouses.includes(spaceId));
  return owner ? owner.id : null;
}

// INFORMAÇÕES EDUCACIONAIS E MODAIS
function explainHouseStatic(space) {
  const modalContainer = document.getElementById("modal-container");
  const houseModal = document.getElementById("house-modal");

  document.getElementById("house-modal-icon").innerText = space.icon;
  document.getElementById("house-modal-title").innerText = space.name;
  
  let costDetails = space.cost ? `<br><br><strong>Custo de Aquisição:</strong> R$ ${space.cost.toLocaleString('pt-BR')}` : "";
  let ownerId = getHouseOwner(space.id);
  let ownerText = "";
  if (ownerId) {
    let owner = G.players.find(p => p.id === ownerId);
    ownerText = `<br><strong>Proprietário:</strong> <span class="p-card-badge token-p${owner.id}">${owner.name}</span>`;
  }

  document.getElementById("house-modal-desc").innerHTML = `
    ${space.description}
    ${costDetails}
    ${ownerText}
  `;
  document.getElementById("house-modal-action-content").innerHTML = "";

  document.getElementById("btn-house-action").classList.add("hidden");
  document.getElementById("btn-house-close").innerText = "Fechar";

  modalContainer.classList.remove("hidden");
  houseModal.classList.remove("hidden");
  
  // Re-bind de fechar sem avançar turno (é só consulta)
  document.getElementById("btn-house-close").onclick = () => {
    closeModal();
  };
}

function showInfoModal(icon, title, descHTML) {
  const modalContainer = document.getElementById("modal-container");
  const houseModal = document.getElementById("house-modal");

  document.getElementById("house-modal-icon").innerText = icon;
  document.getElementById("house-modal-title").innerText = title;
  document.getElementById("house-modal-desc").innerHTML = descHTML;
  document.getElementById("house-modal-action-content").innerHTML = "";

  document.getElementById("btn-house-action").classList.add("hidden");
  document.getElementById("btn-house-close").innerText = "Entendi";

  // Re-bind fechar avançando turno
  document.getElementById("btn-house-close").onclick = () => {
    closeModal();
    nextTurn();
  };

  modalContainer.classList.remove("hidden");
  houseModal.classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal-container").classList.add("hidden");
  document.getElementById("house-modal").classList.add("hidden");
  document.getElementById("payment-modal").classList.add("hidden");
  document.getElementById("card-modal").classList.add("hidden");
  
  // Reset botões
  document.getElementById("btn-house-action").classList.remove("hidden");
  document.getElementById("btn-house-close").innerText = "Fechar";
}

// ATUALIZAÇÃO DA INTERFACE DO SIDEBAR
function updateSidebarUI() {
  const statusContainer = document.getElementById("players-status");
  statusContainer.innerHTML = "";

  G.players.forEach(p => {
    const card = document.createElement("div");
    const isActive = G.players[G.currentPlayerIndex].id === p.id;
    
    card.className = `player-card ${isActive ? 'active active-p' + p.id : ''} ${p.isBankrupt ? 'bankrupt' : ''}`;
    
    let scoreLetter = getScoreLetter(p.score);
    let scoreClass = p.score >= 85 ? 'score-A' : (p.score >= 65 ? 'score-B' : (p.score >= 40 ? 'score-C' : 'score-D'));

    let houseNames = p.ownedHouses.map(id => {
      let space = BOARD_SPACES.find(s => s.id === id);
      return `<span class="owner-house-tag">${space ? space.name : ''}</span>`;
    }).join(" ");

    card.innerHTML = `
      <div class="p-card-header">
        <span class="p-card-name">
          <span class="token token-p${p.id}" style="position:static; display:inline-block;"></span>
          ${p.name} ${p.isBankrupt ? '(FALIDO)' : ''}
        </span>
        <span class="p-card-badge">${p.profileName}</span>
      </div>
      <div class="p-card-grid">
        <div class="p-metric">
          <span class="p-metric-label">Caixa (Saldo)</span>
          <span class="p-metric-val cash">R$ ${p.cash.toLocaleString('pt-BR')}</span>
        </div>
        <div class="p-metric">
          <span class="p-metric-label">Dívidas Ativas</span>
          <span class="p-metric-val debt">R$ ${p.debt.toLocaleString('pt-BR')}</span>
        </div>
        <div class="p-metric">
          <span class="p-metric-label">Fatura Cartão</span>
          <span class="p-metric-val limit">R$ ${p.pendingCardBill.toLocaleString('pt-BR')}</span>
        </div>
        <div class="p-metric">
          <span class="p-metric-label">Ações / Títulos</span>
          <span class="p-metric-val assets">R$ ${(p.stocks + p.bonds).toLocaleString('pt-BR')}</span>
        </div>
        <div class="p-metric" style="grid-column: span 2; display:flex; flex-direction:row; align-items:center; justify-content:space-between; margin-top:4px;">
          <span class="p-metric-label">Saúde Financeira:</span>
          <span class="p-metric-val" style="font-size:0.75rem;">
            <span class="score-dot ${scoreClass}"></span>
            Score ${p.score} (${scoreLetter.substring(0, 1)})
          </span>
        </div>
        ${houseNames ? `<div class="card-owner-indicator">${houseNames}</div>` : ''}
      </div>
    `;
    statusContainer.appendChild(card);
  });
}

function updateBoardCenterRates() {
  document.getElementById("center-selic").innerText = `${(G.selicRate * 100).toFixed(1)}% a.a.`;
  document.getElementById("center-rotativo").innerText = `${(G.creditInterestRate * 100).toFixed(0)}% a.a.`;
}

// LOGS FINANCEIROS
G.log = function(message) {
  // Format formatting markdown
  let formatted = message
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>');
    
  G.logs.unshift(formatted); // Mais recentes no topo
  
  if (G.logs.length > 30) G.logs.pop(); // Cap log
  
  const logContainer = document.getElementById("log-body");
  if (logContainer) {
    logContainer.innerHTML = G.logs.map(log => `<div class="log-entry">${log}</div>`).join("");
  }
};

// ÁUDIO OPERACIONAL SIMPLES (SINTETIZADO)
function playAudioBeep(freq, duration) {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.type = "sine";
    oscillator.frequency.value = freq;
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime); // Volume baixo
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration/1000);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration/1000);
  } catch (e) {
    // Falha silenciosa se áudio bloqueado ou não suportado
  }
}
