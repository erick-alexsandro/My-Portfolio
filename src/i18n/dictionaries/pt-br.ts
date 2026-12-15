import type { Dictionary } from "../types";

export const ptBr: Dictionary = {
  meta: {
    role: "Desenvolvedor Full-Stack",
    description:
      "Portfólio de Erick Alexsandro, desenvolvedor full-stack focado em aplicações web rápidas e acessíveis.",
  },
  nav: {
    brand: "erick",
    ariaLabel: "Navegação principal",
    items: {
      projects: "Projetos",
      about: "Sobre",
      experience: "Experiência",
      education: "Formação",
      contact: "Contato",
    },
    switcherLabel: "Mudar idioma para inglês",
    switcherShort: "EN",
  },
  hero: {
    tagline: ["Engenharia de Software.", "Cibersegurança.", "Full-Stack."],
    viewProjects: "Ver projetos",
    about: "Sobre",
  },
  projects: {
    heading: "Projetos",
    backToProjects: "Voltar aos projetos",
    repoAriaLabel: "Ver repositório no GitHub",
    liveAriaLabel: "Acessar projeto online",
    items: {
      Similartists: {
        title: "Similartists",
        category: "Aplicação web",
        summary:
          "Uma aplicação web para descobrir novos artistas parecidos com os seus favoritos usando a base MusicBrainz/ListenBrainz, a API da Wikipédia e a API do Spotify.",
        description:
          "Projeto criado por Erick Alexsandro com o objetivo de aprofundar o uso das APIs do Last.fm e do Spotify. Como a API do Last.fm passou a exigir assinatura Pro, migrei para a base de dados do MusicBrainz/ListenBrainz, mantendo a API do Spotify para imagens e links e a API da Wikipédia para descrições. O projeto foi desenvolvido originalmente em Vue 3, Vue Router e Vite antes de ser migrado para Next.js.",
      },
      PomodoroApp: {
        title: "Pomodoro App",
        category: "Aplicação desktop",
        summary:
          "Um aplicativo simples de temporizador Pomodoro para gerenciar tarefas e sessões de estudo usando a técnica Pomodoro.",
        description:
          "O PomodoroApp é uma aplicação para gerenciar tarefas e sessões de estudo com a técnica Pomodoro. Inclui criação, edição e conclusão de tarefas, além do controle dos períodos de foco e pausa.",
      },
    },
  },
  about: {
    heading: "Sobre",
    paragraphs: [
      "Estudante de Ciência da Computação apaixonado por tecnologia, inovação e desenvolvimento de software. Experiência prática em desenvolvimento full-stack com C#, .NET, ASP.NET, JavaScript, Node.js, Next.js, React.js e Vue.js, além de conhecimentos em Java, programação orientada a objetos, estruturas de dados e algoritmos.",
      "Sou uma pessoa dedicada e motivada, com forte ética de trabalho e vontade de gerar impacto positivo na área de tecnologia. Estou sempre em busca de novos desafios e oportunidades para evoluir como desenvolvedor e contribuir em projetos relevantes.",
    ],
  },
  experience: {
    heading: "Experiência",
    items: [
      {
        company: "Trival",
        role: "Desenvolvedor Full Stack",
        period: "Dezembro de 2023 – Dezembro de 2024",
        location: "Sumaré, São Paulo, Brasil",
        description: [
          "Desenvolvi sistemas full stack com C#, ASP.NET, JavaScript, Vue.js e Vuetify, integrados a APIs REST e bancos de dados PostgreSQL e MongoDB. Realizei testes funcionais, identifiquei e corrigi bugs, apoiei a manutenção de aplicações e abri e acompanhei chamados de suporte para clientes.",
        ],
        skills: [
          "Vue.js",
          "Vuetify",
          "C#",
          "ASP.NET",
          "JavaScript",
          "REST APIs",
          "PostgreSQL",
          "MongoDB",
          "Testes Funcionais",
          "Correção de Bugs",
          "Suporte ao Cliente",
        ],
      },
      {
        company: "Aliança Geração de Energia",
        role: "Especialista em Redes e Segurança da Informação",
        period: "Fevereiro de 2025 – Presente",
        location: "Belo Horizonte, Minas Gerais, Brasil",
        description: [
          "Prestei suporte técnico, identifiquei e investiguei falhas e gerenciei e validei o inventário de ativos enquanto analisava a topologia de rede. Apliquei conceitos de Segurança da Informação e apoiei o alinhamento de normas e políticas de TI às necessidades do setor elétrico.",
        ],
        skills: [
          "GLPI",
          "Microsoft Active Directory",
          "Suporte Técnico",
          "Análise de Rede",
          "Segurança da Informação",
        ],
      },
    ],
  },
  education: {
    heading: "Formação",
    degreeLabel: "Bacharelado",
    certificationLabel: "Certificação",
    items: [
      {
        type: "degree",
        title: "Ciência da Computação",
        institution: "Centro Universitário UNA",
        period: "Agosto de 2023 – Agosto de 2027",
        activities: [
          "Participação em eventos de programação",
          "Engajamento em projetos de pesquisa ligados a desenvolvimento de software, inteligência artificial e cibersegurança",
          "Disciplinas concluídas em algoritmos, estruturas de dados, bancos de dados, desenvolvimento web e engenharia de software",
        ],
      },
      {
        type: "certification",
        title: "The Web Developer Bootcamp 2024",
        institution: "Udemy",
        period: "2024",
        activities: [
          "Conclusão de curso completo de desenvolvimento web abrangendo HTML, CSS, JavaScript, Node.js, Express.js, MongoDB e React",
          "Desenvolvimento da aplicação web YelpCamp para navegação, cadastro e avaliação de campings",
          "Experiência prática em desenvolvimento front-end e back-end, deploy e controle de versão com Git",
        ],
      },
    ],
  },
  contact: {
    heading: "Contato",
    nameLabel: "Nome",
    emailLabel: "E-mail",
    messageLabel: "Mensagem",
    submitLabel: "Enviar mensagem",
    submittingLabel: "Enviando...",
    sentMessage: "Mensagem enviada. Responderei em breve.",
    errorMessage:
      "Não foi possível enviar a mensagem. Tente novamente ou envie um e-mail diretamente.",
    mailtoSubjectPrefix: "Mensagem do portfólio de",
    mailtoNameLabel: "Nome",
    mailtoEmailLabel: "E-mail",
    mailtoMessageLabel: "Mensagem",
    validation: {
      nameMin: "Digite seu nome.",
      nameMax: "O nome deve ter no máximo 80 caracteres.",
      emailInvalid: "Digite um endereço de e-mail válido.",
      messageMin: "Escreva pelo menos 10 caracteres.",
      messageMax: "A mensagem deve ter no máximo 2000 caracteres.",
    },
  },
  footer: {
    socialNavAriaLabel: "Redes sociais e links",
    emailLabel: "E-mail",
  },
  notFound: {
    title: "Página não encontrada",
    backHome: "Ir para a página inicial",
  },
};
