/* ============================================================
   ARQUIVO DE CONTEÚDO — é aqui que se edita textos, pontos e links.
   Depois de mudar nomes ou textos dos locais, rode: python3 gerar-paginas.py
   ============================================================ */
window.VV = {
  projeto: "Vila Velha Imersiva",
  // Logo oficial (azul para fundo branco, branca para fundo azul). Troque pelo arquivo enviado pela Secretaria de Comunicação.
  logoAzul: "https://www.vilavelha.es.gov.br/img/logos/2023%20Logos%20PMVV%20%28curvas%29_horizontal.svg",
  logoBranca: "https://www.vilavelha.es.gov.br/img/logos/2023%20Logos%20PMVV%20(curvas)_horizontal%20branca%20vermelha.svg",
  // Aparece ao clicar com o botão direito
  empresa: {
    nome: "VIX360 Marketing e Inovação", captacao: "Dezembro de 2026",
    whatsapp: "5527998483430", telefone: "(27) 99848-3430", email: "fabiopedrini@vix360.com.br", site: "www.vix360.com.br"
  },
  iconesNo3DVista: false, // true = os ícones de navegação foram colocados dentro do 3DVista, e a página não desenha os dela
  textoProvisorio: true, // mude para false quando a Secretaria de Comunicação aprovar os textos

  // ladeiras e escadas do Convento: "de>para" = graus de subida (na volta é descida). As outras são percebidas pela altura das setas de ida e volta
  subidas: { "8207>8195": 3, "8195>8168": 3, "8168>8183": 3, "8183>8156": 4, "8156>8144": 5, "8144>8096": 6, "8081>8069": 10, "8069>8045": 8, "8045>7958": 4, "7958>7946": 11 },

  // lente do farol acendendo na Sala da Memória. intervalo: segundos entre um clarão e outro; forca: 1 = normal; luz: [giro, altura] da lâmpada; raio: tamanho em graus
  lampejos: {
    "8328": { intervalo: 3, forca: 1, luz: [-26.29, -9.3], raio: 4.2,
      vidro: [[-31.0, -6.85], [-28.79, -7.15], [-26.51, -7.22], [-24.46, -7.11], [-22.9, -6.86], [-22.72, -9.53], [-22.53, -12.71], [-24.23, -13.25], [-26.54, -13.46], [-29.29, -13.19], [-30.88, -12.69], [-30.98, -9.46]],
      frente: [[[-33.11, -10.63], [-29.68, -10.71], [-30.77, -13.25], [-33.16, -13.61]]] },
    "8340": { intervalo: 3, forca: 1, luz: [-61.93, -33.27], raio: 7,
      vidro: [[-68.56, -27.29], [-65.35, -29.01], [-60.67, -29.81], [-55.98, -29.06], [-52.48, -27.35], [-51.85, -36.17], [-55.7, -38.26], [-60.72, -38.97], [-65.37, -38.32], [-68.65, -36.4]],
      frente: [[[-59.46, -29.98], [-52.01, -34.64], [-57.76, -42.98], [-66.69, -42.81]]] }
  },
  locais: [
    {
      slug: "convento-da-penha", nome: "Convento da Penha", categoria: "historia", capa: "7793",
      tour3dvista: "", // exemplo: "tours/convento-da-penha/index.htm"
      audio: "",       // exemplo: "assets/audio/convento-da-penha.mp3"
      // narração por setor: [panorâmica, arquivo em assets/audio/convento-da-penha/]. Os textos estão em ferramentas/narracao
      narracoes: [["8207", "01-portal-de-entrada.m4a"], ["7901", "02-escadaria-da-entrada.m4a"], ["7781", "03-nave-da-igreja.m4a"], ["8057", "04-sala-dos-milagres.m4a"], ["7970", "05-sala-de-exposicao.m4a"]],
      chamada: "O santuário no alto do penhasco, com a baía aos pés.",
      texto: ["Fundado em 1558 pelo frei Pedro Palácios, o Convento da Penha é um dos santuários mais antigos do Brasil e o principal símbolo de Vila Velha.", "Construído sobre um penhasco de 154 metros de altitude, reúne a capela-mor em madeira entalhada, corredores com pinturas e mirantes voltados para a baía e para o mar."],
      grupos: [
        { nome: "Subida", pontos: [["8207", "portal-de-entrada", "Portal de entrada", 0, 5], ["8195", "ladeira-da-van", "Ladeira da van", -20, 0], ["8168", "ladeira-do-trenzinho", "Ladeira do trenzinho", 0, 2], ["8183", "ladeira-das-placas", "Ladeira da Penitência", -110, 0], ["8156", "ladeira-do-mural", "Ladeira do mural", -70, 0], ["8144", "ladeira-da-mata", "Ladeira da mata", -2, 2]] },
        { nome: "Praça e vistas", pontos: [["8096", "praca-do-estacionamento", "Praça do estacionamento", 165, 5], ["8108", "deck-de-madeira", "Deck de madeira", 10, 0], ["8120", "pedra-com-vista-da-baia", "Pedra com vista da baía", 20, 0], ["8132", "deck-das-fitinhas", "Deck das fitinhas", 15, -4]] },
        { nome: "Área religiosa", pontos: [["8081", "portal-da-area-religiosa", "Portal da Área Religiosa", 10, 3], ["8069", "caminho-de-pedra", "Caminho de pedra", -45, 10], ["8045", "porta-da-sala-dos-milagres", "Porta da Sala dos Milagres", 0, 2], ["8057", "sala-dos-milagres", "Sala dos Milagres", 178, 0]] },
        { nome: "Sala de Exposição", pontos: [["7958", "porta-da-sala-de-exposicao", "Porta da Sala de Exposição", 0, 2], ["7970", "exposicao-entrada", "Exposição: entrada", -5, 0], ["7985", "exposicao-janela", "Exposição: janela", -60, 0], ["7997", "exposicao-paineis", "Exposição: painéis", 10, 0], ["8009", "exposicao-altar", "Exposição: altar", 110, 0], ["8021", "passagem-de-pedra", "Passagem de pedra", 110, 0], ["8033", "sala-do-manto", "Sala do manto", -128, 0]] },
        { nome: "Escadaria", pontos: [["7946", "portao-e-escadaria", "Portão e escadaria", -55, 5], ["7922", "terraco-da-escadaria", "Terraço da escadaria", -20, 0], ["7934", "mirante-da-baia", "Mirante da baía", -30, -2]] },
        { nome: "Entrada do convento", pontos: [["7901", "escadaria-da-entrada", "Escadaria da entrada", -52, 4], ["7757", "sala-de-entrada", "Sala de entrada", -8, 0]] },
        { nome: "Igreja", pontos: [["7769", "entrada-da-igreja", "Entrada da igreja", 88, 0], ["7781", "nave-da-igreja", "Nave da igreja", 45, 2], ["7793", "altar-mor", "Altar-mor", 0, 4], ["7808", "capela-de-santana", "Capela de Sant'Ana", 0, 2]] },
        { nome: "Corredores", pontos: [["7886", "corredor-do-relogio", "Corredor do relógio", -80, 0], ["7871", "corredor-e-varanda", "Corredor e varanda", 75, 0], ["7859", "janela-da-baia", "Janela com vista da baía", 0, 0]] },
        { nome: "Mirantes", pontos: [["7835", "varanda-oeste", "Varanda oeste", 0, 0], ["7823", "varanda-dos-fundos", "Varanda dos fundos", 0, 2], ["7847", "terraco-da-baia", "Terraço da baía", 0, 2]] },
        { nome: "Vista aérea", pontos: [["001_0046", "convento-da-penha-e-cidade", "Convento da Penha e cidade", 22, -14], ["001_0045", "convento-baia-e-terceira-ponte", "Convento, baía e Terceira Ponte", 45, -8]] }
      ]
    },
    {
      slug: "ponte-da-madalena", nome: "Ponte da Madalena", categoria: "natureza", capa: "7579",
      tour3dvista: "", audio: "",
      narracoes: [["001_0022", "01-rio-ponte-e-praia.m4a"], ["7567", "02-entrada-da-passarela.m4a"], ["7591", "03-mirante-do-rio.m4a"], ["7603", "04-caminho-entre-as-arvores.m4a"], ["7543", "05-praca-dos-totens.m4a"]],
      chamada: "A passarela que cruza o rio Jucu até a restinga e o mar.",
      texto: ["A Ponte da Madalena cruza o rio Jucu, na Barra do Jucu, e leva a pé ou de bicicleta até a restinga e a praia.", "O passeio passa pelo pergolado de madeira, pelo mirante do rio e pelo caminho entre as árvores."],
      grupos: [
        { nome: "Vista aérea", pontos: [["001_0022", "rio-ponte-e-praia", "Rio, ponte e praia", -45, -14], ["001_0023", "praia-e-passarela", "Praia e passarela", 60, -14], ["001_0024", "rio-e-manguezal", "Rio e manguezal", 45, -14], ["001_0047", "praia-mata-e-estrada", "Praia, mata e estrada", -42, -12]] },
        { nome: "Ponte", pontos: [["7567", "entrada-da-passarela", "Entrada da passarela", 8, 2], ["7579", "passarela-com-pergolado", "Passarela com pergolado", 0, 2], ["7615", "passarela-sobre-o-rio", "Passarela sobre o rio", -5, 0], ["7591", "mirante-do-rio", "Mirante do rio", 0, -3], ["7627", "saida-da-passarela", "Saída da passarela", -80, 2]] },
        { nome: "Entorno", pontos: [["7603", "caminho-entre-as-arvores", "Caminho entre as árvores", -100, 0], ["7543", "praca-dos-totens", "Praça dos totens", 0, 5], ["7555", "restinga-e-praia", "Restinga e praia", 5, -2], ["7531", "praia", "Praia", 5, 0]] }
      ]
    },
    {
      slug: "igreja-do-rosario", nome: "Igreja do Rosário", categoria: "historia", capa: "7480",
      tour3dvista: "", audio: "",
      narracoes: [["7480", "01-fachada.m4a"], ["7507", "02-nave.m4a"], ["7519", "03-altar.m4a"]],
      chamada: "A igreja mais antiga do estado, no Sítio Histórico da Prainha.",
      texto: ["A Igreja Nossa Senhora do Rosário fica na Prainha, onde Vila Velha começou. Sua origem remonta à chegada de Vasco Fernandes Coutinho, em 1535.", "O tour mostra a fachada na praça, a nave com piso de ladrilho e o altar."],
      grupos: [{ nome: "", pontos: [["7480", "fachada", "Fachada da igreja", 0, 5], ["7492", "interior", "Interior da igreja", 0, 2], ["7507", "nave", "Nave da igreja", -2, 5], ["7519", "altar", "Altar da igreja", 0, 2]] }]
    },
    {
      slug: "orla-da-praia", nome: "Orla da Praia", categoria: "natureza", capa: "001_0033",
      tour3dvista: "", audio: "",
      narracoes: [["001_0033", "01-praia-predios-e-morro.m4a"], ["001_0029", "02-orla-e-ilhas.m4a"], ["7745", "03-calcadao.m4a"], ["7718", "04-banana-boat.m4a"]],
      chamada: "Calçadão, ciclovia e esporte à beira do mar.",
      texto: ["A orla de Vila Velha reúne calçadão, ciclovia, quiosques e áreas de esporte e lazer.", "Veja a praia do alto, com as ilhas e o morro ao fundo, e depois desça para caminhar pela areia."],
      grupos: [
        { nome: "Vista aérea", pontos: [["001_0033", "praia-predios-e-morro", "Praia, prédios e morro", -42, -12], ["001_0032", "praia-e-pedras", "Praia e pedras", -42, -12], ["001_0031", "praia-e-morro", "Praia e morro", -25, -10], ["001_0030", "orla-e-predios", "Orla e prédios", 80, -10], ["001_0029", "orla-e-ilhas", "Orla e ilhas", 155, -10], ["001_0034", "orla-e-mar-aberto", "Orla e mar aberto", -120, -10], ["001_0048", "orla-predios-e-mar", "Orla, prédios e mar", -80, -12]] },
        { nome: "Calçadão", pontos: [["7745", "calcadao", "Calçadão da orla", 0, 2], ["7733", "quiosque", "Orla e quiosque", 0, 2], ["7654", "coqueiros", "Calçadão dos coqueiros", 0, 5], ["7666", "parquinho", "Parquinho", -28, 4]] },
        { nome: "Praia", pontos: [["7718", "banana-boat", "Praia com banana boat", 0, 0], ["7642", "praia-2", "Praia 2", 0, 2], ["7678", "praia-3", "Praia 3", 0, 2], ["7694", "praia-4", "Praia 4", 0, 2], ["7706", "praia-5", "Praia 5", 0, 0]] }
      ]
    },
    {
      slug: "farol-de-santa-luzia", nome: "Farol de Santa Luzia", categoria: "historia", capa: "8220",
      tour3dvista: "", audio: "",
      narracoes: [["001_01_01", "01-farol-visto-do-alto.m4a"], ["8220", "02-praca-do-farol.m4a"], ["8256", "03-deck-com-vista-do-mar.m4a"], ["8328", "04-sala-da-memoria.m4a"]],
      chamada: "O farol de 1871 que guia a entrada da baía.",
      texto: ["Inaugurado em 1871, o Farol de Santa Luzia orienta os navios na entrada da baía de Vitória."],
      grupos: [
        { nome: "Vista aérea", pontos: [["001_01_01", "farol-visto-do-alto", "Farol visto do alto", 28, -16]] },
        { nome: "Entrada", pontos: [["8367", "portao-da-rua", "Portão da rua", 0, 5], ["8352", "entrada-do-farol", "Entrada do farol", 0, 4], ["8316", "rua-do-farol", "Rua do farol", 0, 3], ["8304", "rua-das-casas", "Rua das casas", 0, 3], ["8292", "casario", "Casario", 0, 3]] },
        { nome: "Farol e vistas", pontos: [["8220", "praca-do-farol", "Praça do farol", -80, 12], ["8280", "casa-do-leme", "Casa do leme", 3, 6], ["8268", "ancora-e-jardim", "Âncora e jardim", 10, -4], ["8256", "deck-com-vista-do-mar", "Deck com vista do mar", 0, -4], ["8244", "leme-com-vista-do-mar", "Leme com vista do mar", 0, -8], ["8232", "deck-de-madeira", "Deck de madeira", -20, -4]] },
        { nome: "Sala da Memória", pontos: [["8328", "sala-da-memoria", "Sala da Memória", 0, 0], ["8340", "pintura-do-farol", "Pintura do farol", 50, 2]] },
        { nome: "Loja de lembranças", pontos: [["8379", "loja-entrada", "Loja: entrada", 0, 0], ["8391", "loja-balcao", "Loja: balcão", 35, -3], ["8403", "loja-bones-e-bolsas", "Loja: bonés e bolsas", 0, 0], ["8415", "loja-camisetas", "Loja: camisetas", 70, 0]] }
      ]
    },
    {
      slug: "ilhas-itatiaia", nome: "Ilhas Itatiaia", categoria: "natureza", capa: "001_02_31",
      tour3dvista: "", audio: "",
      narracoes: [["001_02_30", "01-ilha-vista-do-alto.m4a"], ["02_10", "02-prainha.m4a"], ["02_04", "03-praia-da-lagoa.m4a"], ["02_16", "04-costao-leste.m4a"]],
      chamada: "Prainha, lagoa e costões a 800 metros da costa.",
      texto: ["As Ilhas Itatiaia ficam a cerca de 800 metros da costa de Vila Velha e são Área de Preservação Permanente.", "O tour dá a volta em uma das ilhas: a prainha, a cabana de madeira, a trilha, a lagoa que se forma entre as pedras e os costões voltados para a cidade e para o mar aberto.", "As aves marinhas se reproduzem aqui. Entre 15 de abril e 15 de outubro, período de defeso, o desembarque é proibido."],
      grupos: [
        { nome: "Vista aérea", pontos: [["001_02_30", "ilha-vista-do-alto", "Ilha vista do alto", -25, -45], ["001_02_31", "prainha-vista-do-mar", "Prainha vista do mar", 130, -24], ["001_02_32", "ilha-e-lagoa-do-alto", "Ilha e lagoa do alto", 15, -28]] },
        { nome: "Prainha", pontos: [["02_10", "prainha", "Prainha", 10, -2], ["02_11", "beira-da-agua", "Beira da água", 0, -4], ["02_13", "poco-entre-as-pedras", "Poço entre as pedras", 20, -6], ["02_12", "pedra-da-prainha", "Pedra da prainha", -40, -2]] },
        { nome: "Cabana", pontos: [["02_09", "caminho-da-cabana", "Caminho da cabana", 10, 0], ["02_06", "cabana-lado-da-trilha", "Cabana: lado da trilha", 60, 0], ["02_07", "cabana-interior", "Cabana: interior", 60, 0], ["02_08", "cabana-fundos", "Cabana: fundos", -55, -2]] },
        { nome: "Costão norte e lagoa", pontos: [["02_01", "pedra-com-vista-da-cidade", "Pedra com vista da cidade", 10, -2], ["02_02", "costao-norte", "Costão norte", 30, -3], ["02_03", "pedras-da-lagoa", "Pedras da lagoa", -10, -4], ["02_05", "trilha", "Trilha", 0, -3], ["02_04", "praia-da-lagoa", "Praia da lagoa", 0, -4], ["02_14", "laje-da-lagoa", "Laje da lagoa", -10, -4], ["02_15", "lagoa-na-mare-baixa", "Lagoa na maré baixa", 20, -6]] },
        { nome: "Lado leste", pontos: [["02_16", "costao-leste", "Costão leste", 20, -2], ["02_17", "pedras-do-mar-aberto", "Pedras do mar aberto", -20, -3], ["02_18", "pedras-redondas", "Pedras redondas", 150, -3], ["02_19", "piscinas-entre-as-pedras", "Piscinas entre as pedras", -10, -6], ["02_20", "areia-entre-as-pedras", "Areia entre as pedras", -60, -3]] },
        { nome: "Lado sul", pontos: [["02_21", "pedras-grandes", "Pedras grandes", 10, -3], ["02_22", "paredao-de-pedra", "Paredão de pedra", -40, 2], ["02_23", "laje-e-bromelias", "Laje e bromélias", 0, -2], ["02_24", "costao-sul", "Costão sul", 0, -3], ["02_25", "lajes-do-oeste", "Lajes do oeste", 10, -4]] },
        { nome: "Lado oeste", pontos: [["02_27", "pedra-branca", "Pedra branca", 60, 0], ["02_28", "enseada", "Enseada", 20, -4], ["02_26", "vista-da-prainha", "Vista da prainha", 120, -3], ["02_29", "mirante-da-prainha", "Mirante da prainha", 125, -5]] }
      ]
    }
  ],
  categorias: { historia: "História e fé", natureza: "Praias e natureza" }
};
VV.locais.forEach(l => { l.pontos = l.grupos.flatMap(g => g.pontos = g.pontos.map(([id, slug, nome, yaw, pitch]) => ({ id, slug, nome, yaw, pitch, grupo: g.nome, nome3dvista: nome }))); });
