begin;

insert into public.portfolio_site (id, name, wordmark, email, nav_hrefs, hero_image) values
  (1, 'Erick Alexsandro', 'ERICK ALEXSANDRO', 'erickalexsandrocontato@gmail.com', '{
  "projects": "#projects",
  "about": "#about",
  "experience": "#experience",
  "education": "#education",
  "contact": "#contact"
}'::jsonb, '/images/erick-standing-horizontal.jpeg');

insert into public.portfolio_skills (locale, skills) values
  ('en', array['C#', 'Python', 'TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'Claude Code', 'SQL', 'Git', 'Docker', 'NoSQL', 'MongoDB']),
  ('pt-br', array['C#', 'Python', 'TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'Claude Code', 'SQL', 'Git', 'Docker', 'NoSQL', 'MongoDB']);

insert into public.portfolio_social_links (position, locale, label, href) values
  (1, null, 'GitHub', 'https://github.com/erick-alexsandro'),
  (2, null, 'LinkedIn', 'https://linkedin.com/in/erick-alexsandro'),
  (3, 'pt-br', 'Currículo', 'https://drive.google.com/file/d/1RcVE1W6H4Yw-so-7luEIAgq9o9HVWLEX/view?usp=sharing'),
  (4, 'en', 'Resume', 'https://drive.google.com/file/d/1WuUuZBHb3Fo64dBeBziugrzJ-9U_3VXs/view?usp=sharing');

insert into public.portfolio_copy (locale, section, content) values
  ('en', 'meta', '{
  "role": "Full-stack developer",
  "description": "Portfolio of Erick Alexsandro, a full-stack developer building fast, accessible web apps."
}'::jsonb),
  ('en', 'nav', '{
  "brand": "erick",
  "ariaLabel": "Primary navigation",
  "items": {
    "projects": "Projects",
    "about": "About",
    "experience": "Experience",
    "education": "Education",
    "contact": "Contact"
  },
  "switcherLabel": "Switch language to Portuguese (Brazil)",
  "switcherShort": "PT-BR"
}'::jsonb),
  ('en', 'hero', '{
  "tagline": [
    "Software Engineering.",
    "Cybersecurity.",
    "FullStack."
  ],
  "viewProjects": "View projects",
  "about": "About"
}'::jsonb),
  ('en', 'projects', '{
  "heading": "Projects",
  "backToProjects": "Back to projects",
  "repoAriaLabel": "View GitHub repository",
  "liveAriaLabel": "Visit live project"
}'::jsonb),
  ('en', 'about', '{
  "heading": "About",
  "paragraphs": [
    "Computer Science student with a strong passion for technology, innovation, and software development. Hands-on experience in full-stack development using C#, .NET, ASP.NET, JavaScript, Node.js, Next.js, React.js, and Vue.js, along with working knowledge of Java, object-oriented programming, and data structures and algorithms.",
    "I am a highly motivated and dedicated individual with a strong work ethic and a desire to make a positive impact in the tech industry. I am always looking for new challenges and opportunities to grow as a developer and contribute to meaningful projects."
  ]
}'::jsonb),
  ('en', 'experience', '{
  "heading": "Experience",
  "items": [
    {
      "company": "Trival",
      "role": "Full Stack Developer",
      "period": "December 2023 - December 2024",
      "location": "Sumaré, São Paulo, Brazil",
      "description": [
        "Developed full stack systems with C#, ASP.NET, JavaScript, Vue.js and Vuetify, integrated with REST APIs and PostgreSQL and MongoDB databases. Ran functional tests, identified and fixed bugs, supported application maintenance, and opened and followed up on support tickets for clients"
      ],
      "skills": [
        "Vue.js",
        "Vuetify",
        "C#",
        "ASP.NET",
        "JavaScript",
        "REST APIs",
        "PostgreSQL",
        "MongoDB",
        "Functional Testing",
        "Bug Fixing",
        "Client Support"
      ]
    },
    {
      "company": "Aliança Geração de Energia",
      "role": "Networks and Information Security Specialist",
      "period": "February 2025 — Present",
      "location": "Belo Horizonte, Minas Gerais, Brazil",
      "description": [
        "Provided technical support, identified and investigated failures, and managed and validated the asset inventory while analyzing network topology. Applied Information Security concepts and helped align IT standards and policies with the needs of the electric power sector"
      ],
      "skills": [
        "GLPI",
        "Microsoft Active Directory",
        "Technical Support",
        "Network Analysis",
        "Information Security"
      ]
    }
  ]
}'::jsonb),
  ('en', 'education', '{
  "heading": "Education",
  "degreeLabel": "Bachelor''s degree",
  "certificationLabel": "Certification",
  "items": [
    {
      "type": "degree",
      "title": "Computer Science",
      "institution": "Centro Universitário UNA",
      "period": "August 2023 - August 2027",
      "activities": [
        "Participated in programming events",
        "Engaged in research projects related to software development, artificial intelligence, and cybersecurity",
        "Completed coursework in algorithms, data structures, databases, web development, and software engineering"
      ]
    },
    {
      "type": "certification",
      "title": "The Web Developer Bootcamp 2024",
      "institution": "Udemy",
      "period": "2024",
      "activities": [
        "Completed a comprehensive web development course covering HTML, CSS, JavaScript, Node.js, Express.js, MongoDB, and React",
        "Built a Yelp-style web application called YelpCamp where users can browse, submit, rate, and review campgrounds",
        "Gained practical experience in front-end and back-end development, as well as deployment and version control using Git"
      ]
    }
  ]
}'::jsonb),
  ('en', 'contact', '{
  "heading": "Contact",
  "nameLabel": "Name",
  "emailLabel": "Email",
  "messageLabel": "Message",
  "submitLabel": "Send message",
  "submittingLabel": "Sending",
  "sentMessage": "Message sent. I will reply soon.",
  "errorMessage": "The message could not be sent. Try again or email me directly.",
  "mailtoSubjectPrefix": "Portfolio message from",
  "mailtoNameLabel": "Name",
  "mailtoEmailLabel": "Email",
  "mailtoMessageLabel": "Message",
  "validation": {
    "nameMin": "Enter your name.",
    "nameMax": "Name must be at most 80 characters.",
    "emailInvalid": "Enter a valid email address.",
    "messageMin": "Write at least 10 characters.",
    "messageMax": "Message must be at most 2000 characters."
  }
}'::jsonb),
  ('en', 'footer', '{
  "socialNavAriaLabel": "Social links",
  "emailLabel": "Email"
}'::jsonb),
  ('en', 'notFound', '{
  "title": "Page not found",
  "backHome": "Go to the home page"
}'::jsonb),
  ('pt-br', 'meta', '{
  "role": "Desenvolvedor Full-Stack",
  "description": "Portfólio de Erick Alexsandro, desenvolvedor full-stack focado em aplicações web rápidas e acessíveis."
}'::jsonb),
  ('pt-br', 'nav', '{
  "brand": "erick",
  "ariaLabel": "Navegação principal",
  "items": {
    "projects": "Projetos",
    "about": "Sobre",
    "experience": "Experiência",
    "education": "Formação",
    "contact": "Contato"
  },
  "switcherLabel": "Mudar idioma para inglês",
  "switcherShort": "EN"
}'::jsonb),
  ('pt-br', 'hero', '{
  "tagline": [
    "Engenharia de Software.",
    "Cibersegurança.",
    "Full-Stack."
  ],
  "viewProjects": "Ver projetos",
  "about": "Sobre"
}'::jsonb),
  ('pt-br', 'projects', '{
  "heading": "Projetos",
  "backToProjects": "Voltar aos projetos",
  "repoAriaLabel": "Ver repositório no GitHub",
  "liveAriaLabel": "Acessar projeto online"
}'::jsonb),
  ('pt-br', 'about', '{
  "heading": "Sobre",
  "paragraphs": [
    "Estudante de Ciência da Computação apaixonado por tecnologia, inovação e desenvolvimento de software. Experiência prática em desenvolvimento full-stack com C#, .NET, ASP.NET, JavaScript, Node.js, Next.js, React.js e Vue.js, além de conhecimentos em Java, programação orientada a objetos, estruturas de dados e algoritmos.",
    "Sou uma pessoa dedicada e motivada, com forte ética de trabalho e vontade de gerar impacto positivo na área de tecnologia. Estou sempre em busca de novos desafios e oportunidades para evoluir como desenvolvedor e contribuir em projetos relevantes."
  ]
}'::jsonb),
  ('pt-br', 'experience', '{
  "heading": "Experiência",
  "items": [
    {
      "company": "Trival",
      "role": "Desenvolvedor Full Stack",
      "period": "Dezembro de 2023 – Dezembro de 2024",
      "location": "Sumaré, São Paulo, Brasil",
      "description": [
        "Desenvolvi sistemas full stack com C#, ASP.NET, JavaScript, Vue.js e Vuetify, integrados a APIs REST e bancos de dados PostgreSQL e MongoDB. Realizei testes funcionais, identifiquei e corrigi bugs, apoiei a manutenção de aplicações e abri e acompanhei chamados de suporte para clientes."
      ],
      "skills": [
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
        "Suporte ao Cliente"
      ]
    },
    {
      "company": "Aliança Geração de Energia",
      "role": "Especialista em Redes e Segurança da Informação",
      "period": "Fevereiro de 2025 – Presente",
      "location": "Belo Horizonte, Minas Gerais, Brasil",
      "description": [
        "Prestei suporte técnico, identifiquei e investiguei falhas e gerenciei e validei o inventário de ativos enquanto analisava a topologia de rede. Apliquei conceitos de Segurança da Informação e apoiei o alinhamento de normas e políticas de TI às necessidades do setor elétrico."
      ],
      "skills": [
        "GLPI",
        "Microsoft Active Directory",
        "Suporte Técnico",
        "Análise de Rede",
        "Segurança da Informação"
      ]
    }
  ]
}'::jsonb),
  ('pt-br', 'education', '{
  "heading": "Formação",
  "degreeLabel": "Bacharelado",
  "certificationLabel": "Certificação",
  "items": [
    {
      "type": "degree",
      "title": "Ciência da Computação",
      "institution": "Centro Universitário UNA",
      "period": "Agosto de 2023 – Agosto de 2027",
      "activities": [
        "Participação em eventos de programação",
        "Engajamento em projetos de pesquisa ligados a desenvolvimento de software, inteligência artificial e cibersegurança",
        "Disciplinas concluídas em algoritmos, estruturas de dados, bancos de dados, desenvolvimento web e engenharia de software"
      ]
    },
    {
      "type": "certification",
      "title": "The Web Developer Bootcamp 2024",
      "institution": "Udemy",
      "period": "2024",
      "activities": [
        "Conclusão de curso completo de desenvolvimento web abrangendo HTML, CSS, JavaScript, Node.js, Express.js, MongoDB e React",
        "Desenvolvimento da aplicação web YelpCamp para navegação, cadastro e avaliação de campings",
        "Experiência prática em desenvolvimento front-end e back-end, deploy e controle de versão com Git"
      ]
    }
  ]
}'::jsonb),
  ('pt-br', 'contact', '{
  "heading": "Contato",
  "nameLabel": "Nome",
  "emailLabel": "E-mail",
  "messageLabel": "Mensagem",
  "submitLabel": "Enviar mensagem",
  "submittingLabel": "Enviando...",
  "sentMessage": "Mensagem enviada. Responderei em breve.",
  "errorMessage": "Não foi possível enviar a mensagem. Tente novamente ou envie um e-mail diretamente.",
  "mailtoSubjectPrefix": "Mensagem do portfólio de",
  "mailtoNameLabel": "Nome",
  "mailtoEmailLabel": "E-mail",
  "mailtoMessageLabel": "Mensagem",
  "validation": {
    "nameMin": "Digite seu nome.",
    "nameMax": "O nome deve ter no máximo 80 caracteres.",
    "emailInvalid": "Digite um endereço de e-mail válido.",
    "messageMin": "Escreva pelo menos 10 caracteres.",
    "messageMax": "A mensagem deve ter no máximo 2000 caracteres."
  }
}'::jsonb),
  ('pt-br', 'footer', '{
  "socialNavAriaLabel": "Redes sociais e links",
  "emailLabel": "E-mail"
}'::jsonb),
  ('pt-br', 'notFound', '{
  "title": "Página não encontrada",
  "backHome": "Ir para a página inicial"
}'::jsonb);

insert into public.portfolio_projects (slug, position, year, stack, image, video, href, repo) values
  ('Similartists', 1, 2025, array['Next.js', 'React', 'MusicBrainz', 'ListenBrainz', 'Wikipedia API', 'Spotify API'], '/images/similartists.gif', '/images/similartists.mp4', 'https://similartists.netlify.app/', 'https://github.com/erick-alexsandro/Similartists'),
  ('PomodoroApp', 2, 2025, array['C#'], '/images/pomodoroapp.png', null, 'https://github.com/erick-alexsandro/PomodoroApp', 'https://github.com/erick-alexsandro/PomodoroApp');

insert into public.portfolio_project_copy (project_slug, locale, title, category, summary, description) values
  ('Similartists', 'en', 'Similartists', 'Web app', 'A web application that helps you discover new artists similar to your favorites using the MusicBrainz/ListenBrainz Datahost, Wikipedia API and Spotify API.', 'This project was created by Erick Alexsandro with the purpose of learning more about how to use the Last.fm and Spotify APIs. However, since the Last.fm API now requires a Pro subscription, I decided to switch to the MusicBrainz/ListenBrainz database, using the Spotify API for images and links and the Wikipedia API for descriptions. The project was originally built with Vue 3, Vue Router, and Vite before I migrated it to Next.js.'),
  ('PomodoroApp', 'en', 'Pomodoro App', 'Desktop app', 'A simple Pomodoro timer app that helps users manage their tasks and study sessions using the Pomodoro technique.', 'PomodoroApp is an application that helps users manage their tasks and study sessions using the Pomodoro technique. It includes functionalities for creating, editing and completing tasks, as well as controlling work time and breaks.'),
  ('Similartists', 'pt-br', 'Similartists', 'Aplicação web', 'Uma aplicação web para descobrir novos artistas parecidos com os seus favoritos usando a base MusicBrainz/ListenBrainz, a API da Wikipédia e a API do Spotify.', 'Projeto criado por Erick Alexsandro com o objetivo de aprofundar o uso das APIs do Last.fm e do Spotify. Como a API do Last.fm passou a exigir assinatura Pro, migrei para a base de dados do MusicBrainz/ListenBrainz, mantendo a API do Spotify para imagens e links e a API da Wikipédia para descrições. O projeto foi desenvolvido originalmente em Vue 3, Vue Router e Vite antes de ser migrado para Next.js.'),
  ('PomodoroApp', 'pt-br', 'Pomodoro App', 'Aplicação desktop', 'Um aplicativo simples de temporizador Pomodoro para gerenciar tarefas e sessões de estudo usando a técnica Pomodoro.', 'O PomodoroApp é uma aplicação para gerenciar tarefas e sessões de estudo com a técnica Pomodoro. Inclui criação, edição e conclusão de tarefas, além do controle dos períodos de foco e pausa.');

commit;
