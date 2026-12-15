/** Copy for the promotional page. English follows README.md; Portuguese follows README.pt-BR.md. */

export const repositoryUrl = "https://github.com/ID42Studio/hermes-bot";
export const agentUrl = "https://github.com/NousResearch/hermes-agent";

const features = {
  en: [
    {
      title: "One continuous chat",
      body: "Each bot keeps a single thread. The history stays with that bot. Rooms, when the gateway offers them, are a shared thread for two to six bots.",
    },
    {
      title: "An avatar that moves",
      body: "While a reply is in progress the avatar hops, and a few words name the step. After a moment the line simply says it is working.",
    },
    {
      title: "The same UI on a phone",
      body: "Android draws the same screen inside the system status and navigation bars. The bot list opens from the menu.",
    },
    {
      title: "The agent stays put",
      body: "Hermes Bot is the client. The model, the memory, and the tools stay on the gateway you already run.",
    },
  ],
  "pt-BR": [
    {
      title: "Uma conversa contínua",
      body: "Cada bot guarda um único fio. O histórico fica com aquele bot. Salas, quando o gateway as oferece, são um fio compartilhado de dois a seis bots.",
    },
    {
      title: "Um avatar que se move",
      body: "Enquanto a resposta anda, o avatar dá um pulinho, e poucas palavras nomeiam o passo. Depois de um momento a linha só diz que ele está trabalhando.",
    },
    {
      title: "A mesma interface no telefone",
      body: "No Android a mesma tela fica dentro das barras do sistema. A lista de bots abre pelo menu.",
    },
    {
      title: "O agente fica no servidor",
      body: "O Hermes Bot é o cliente. O modelo, a memória e as ferramentas ficam no gateway que você já executa.",
    },
  ],
};

export const locales = [
  {
    id: "pt-BR",
    htmlLang: "pt-BR",
    ogLocale: "pt_BR",
    dir: "",
    label: "Português",
    switchLabel: "Idioma",
    skip: "Ir para o conteúdo",
    documentTitle: "Hermes Bot — Fale com os seus bots.",
    description:
      "Um cliente discreto, para desktop e Android, de um gateway Hermes Agent que você já executa. Linux, Windows, macOS e Android.",
    tagline: "Fale com os seus bots.",
    leadBefore: "Um cliente discreto, para desktop e Android, de um gateway ",
    leadAfter:
      " que você já executa. Uma conversa, um avatar que se move enquanto o bot trabalha, e uma linha curta dizendo o que ele está fazendo.",
    download: "Baixar",
    source: "Código",
    github: "GitHub",
    heroAlt:
      "Conversa no desktop com o Hermes. A barra lateral lista os bots e uma sala Planning. O fio mostra uma tabela, código e um preview HTML escrito pelo bot.",
    heroCaption: "Conversa no desktop contra o gateway de demonstração. O cabeçalho é a barra da janela.",
    featuresTitle: "Uma tela quieta",
    features: features["pt-BR"],
    workingTitle: "Enquanto o bot trabalha",
    workingBody: "O avatar e a frase são o indicador inteiro. O botão de enviar vira parar.",
    workingAlt:
      "Animação da linha de trabalho: o avatar do bot ao lado de Working on it, e o botão de enviar como parar.",
    workingCaption: "A linha de trabalho. Com menos movimento, a página mostra a captura parada.",
    phoneTitle: "No telefone",
    phoneBody: "O cabeçalho guarda o nome do bot, a lista abre pelo menu, e a conexão é o ponto à direita.",
    phoneLightAlt: "Layout do telefone no modo claro, com o nome do bot no cabeçalho e um preview HTML na conversa.",
    phoneDrawerAlt: "Lista de bots no telefone, com Hermes, Pesquisa e uma sala Planning.",
    platformsTitle: "Linux, Windows, macOS e Android",
    platformsBody:
      "Os instaladores atuais estão na última versão. Os arquivos se chamam hermes-bot-<version>-<os>-<arch>.",
    platformsNote:
      "As builds publicadas são amd64 no Linux, x64 no Windows, arm64 no Android e Apple silicon no macOS. As builds de Windows e macOS não têm assinatura de código, então o sistema pode pedir confirmação na primeira abertura.",
    latestRelease: "Última versão",
    allFiles: "Todos os arquivos no GitHub",
    seeRelease: "Ver a última versão",
    linux: "Linux",
    windows: "Windows",
    macos: "macOS",
    android: "Android",
    linuxDetail: "Debian e Ubuntu",
    windowsDetail: "Instalador",
    macosDetail: "Apple silicon",
    androidDetail: "arm64, Android 8 ou mais novo",
    downloadDeb: "Baixar .deb",
    downloadExe: "Baixar instalador",
    downloadDmg: "Baixar imagem de disco",
    downloadApk: "Baixar APK",
    also: "Também",
    footerLicense: "Licença MIT",
    footerCopy: "Copyright (c) 2026 ID42 Studio.",
    notFoundTitle: "Esta página não está aqui.",
    notFoundBody: "O endereço não corresponde a uma página deste site.",
    backHome: "Voltar ao Hermes Bot",
  },
  {
    id: "en",
    htmlLang: "en",
    ogLocale: "en_US",
    dir: "en",
    label: "English",
    switchLabel: "Language",
    skip: "Skip to content",
    documentTitle: "Hermes Bot — Talk with your bots.",
    description:
      "A quiet desktop and Android client for a Hermes Agent gateway you already run. Linux, Windows, macOS, and Android.",
    tagline: "Talk with your bots.",
    leadBefore: "A quiet desktop and Android client for a ",
    leadAfter:
      " gateway you already run. One chat, an avatar that moves while the bot works, and a short line that says what it is doing.",
    download: "Download",
    source: "Source",
    github: "GitHub",
    heroAlt:
      "Desktop chat with Hermes. The sidebar lists bots and a Planning room. The thread shows a table, code, and an HTML preview the bot wrote.",
    heroCaption: "Desktop chat against the local demo gateway. The header is the window title bar.",
    featuresTitle: "A quiet screen",
    features: features.en,
    workingTitle: "While the bot works",
    workingBody: "The avatar and the phrase are the whole indicator. The send button becomes stop.",
    workingAlt:
      "Animation of the working line: the bot avatar sits beside Working on it, and the send button is a stop control.",
    workingCaption: "The working line. With reduced motion, the page shows the still capture.",
    phoneTitle: "On a phone",
    phoneBody: "The header keeps the bot name, the bot list opens from the menu, and the connection is the dot at the right.",
    phoneLightAlt: "Phone layout in light mode, with the bot name in the header and an HTML preview in the chat.",
    phoneDrawerAlt: "Phone bot list with Hermes, Pesquisa, and a Planning room.",
    platformsTitle: "Linux, Windows, macOS, and Android",
    platformsBody: "Current installers are on the latest release. Files are named hermes-bot-<version>-<os>-<arch>.",
    platformsNote:
      "Published builds are amd64 on Linux, x64 on Windows, arm64 on Android, and Apple silicon on macOS. Windows and macOS builds are not code-signed, so the system may ask you to confirm the first open.",
    latestRelease: "Latest release",
    allFiles: "All files on GitHub",
    seeRelease: "See the latest release",
    linux: "Linux",
    windows: "Windows",
    macos: "macOS",
    android: "Android",
    linuxDetail: "Debian and Ubuntu",
    windowsDetail: "Setup",
    macosDetail: "Apple silicon",
    androidDetail: "arm64, Android 8 or newer",
    downloadDeb: "Download .deb",
    downloadExe: "Download setup",
    downloadDmg: "Download disk image",
    downloadApk: "Download APK",
    also: "Also",
    footerLicense: "MIT License",
    footerCopy: "Copyright (c) 2026 ID42 Studio.",
    notFoundTitle: "This page is not here.",
    notFoundBody: "The address does not match a page on this site.",
    backHome: "Back to Hermes Bot",
  },
];
