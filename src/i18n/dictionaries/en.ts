import type { Dictionary } from "../types";

export const en: Dictionary = {
  meta: {
    role: "Full-stack developer",
    description:
      "Portfolio of Erick Alexsandro, a full-stack developer building fast, accessible web apps.",
  },
  nav: {
    brand: "erick",
    ariaLabel: "Primary navigation",
    items: {
      projects: "Projects",
      about: "About",
      experience: "Experience",
      education: "Education",
      contact: "Contact",
    },
    switcherLabel: "Switch language to Portuguese (Brazil)",
    switcherShort: "PT-BR",
  },
  hero: {
    tagline: ["Software Engineering.", "Cybersecurity.", "FullStack."],
    viewProjects: "View projects",
    about: "About",
  },
  projects: {
    heading: "Projects",
    backToProjects: "Back to projects",
    repoAriaLabel: "View GitHub repository",
    liveAriaLabel: "Visit live project",
    items: {
      Similartists: {
        title: "Similartists",
        category: "Web app",
        summary:
          "A web application that helps you discover new artists similar to your favorites using the MusicBrainz/ListenBrainz Datahost, Wikipedia API and Spotify API.",
        description:
          "This project was created by Erick Alexsandro with the purpose of learning more about how to use the Last.fm and Spotify APIs. However, since the Last.fm API now requires a Pro subscription, I decided to switch to the MusicBrainz/ListenBrainz database, using the Spotify API for images and links and the Wikipedia API for descriptions. The project was originally built with Vue 3, Vue Router, and Vite before I migrated it to Next.js.",
      },
      PomodoroApp: {
        title: "Pomodoro App",
        category: "Desktop app",
        summary:
          "A simple Pomodoro timer app that helps users manage their tasks and study sessions using the Pomodoro technique.",
        description:
          "PomodoroApp is an application that helps users manage their tasks and study sessions using the Pomodoro technique. It includes functionalities for creating, editing and completing tasks, as well as controlling work time and breaks.",
      },
    },
  },
  about: {
    heading: "About",
    paragraphs: [
      "Computer Science student with a strong passion for technology, innovation, and software development. Hands-on experience in full-stack development using C#, .NET, ASP.NET, JavaScript, Node.js, Next.js, React.js, and Vue.js, along with working knowledge of Java, object-oriented programming, and data structures and algorithms.",
      "I am a highly motivated and dedicated individual with a strong work ethic and a desire to make a positive impact in the tech industry. I am always looking for new challenges and opportunities to grow as a developer and contribute to meaningful projects.",
    ],
  },
  experience: {
    heading: "Experience",
    items: [
      {
        company: "Trival",
        role: "Full Stack Developer",
        period: "December 2023 - December 2024",
        location: "Sumaré, São Paulo, Brazil",
        description: [
          "Developed full stack systems with C#, ASP.NET, JavaScript, Vue.js and Vuetify, integrated with REST APIs and PostgreSQL and MongoDB databases. Ran functional tests, identified and fixed bugs, supported application maintenance, and opened and followed up on support tickets for clients",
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
          "Functional Testing",
          "Bug Fixing",
          "Client Support",
        ],
      },
      {
        company: "Aliança Geração de Energia",
        role: "Networks and Information Security Specialist",
        period: "February 2025 — Present",
        location: "Belo Horizonte, Minas Gerais, Brazil",
        description: [
          "Provided technical support, identified and investigated failures, and managed and validated the asset inventory while analyzing network topology. Applied Information Security concepts and helped align IT standards and policies with the needs of the electric power sector",
        ],
        skills: [
          "GLPI",
          "Microsoft Active Directory",
          "Technical Support",
          "Network Analysis",
          "Information Security",
        ],
      },
    ],
  },
  education: {
    heading: "Education",
    degreeLabel: "Bachelor's degree",
    certificationLabel: "Certification",
    items: [
      {
        type: "degree",
        title: "Computer Science",
        institution: "Centro Universitário UNA",
        period: "August 2023 - August 2027",
        activities: [
          "Participated in programming events",
          "Engaged in research projects related to software development, artificial intelligence, and cybersecurity",
          "Completed coursework in algorithms, data structures, databases, web development, and software engineering",
        ],
      },
      {
        type: "certification",
        title: "The Web Developer Bootcamp 2024",
        institution: "Udemy",
        period: "2024",
        activities: [
          "Completed a comprehensive web development course covering HTML, CSS, JavaScript, Node.js, Express.js, MongoDB, and React",
          "Built a Yelp-style web application called YelpCamp where users can browse, submit, rate, and review campgrounds",
          "Gained practical experience in front-end and back-end development, as well as deployment and version control using Git",
        ],
      },
    ],
  },
  contact: {
    heading: "Contact",
    nameLabel: "Name",
    emailLabel: "Email",
    messageLabel: "Message",
    submitLabel: "Send message",
    submittingLabel: "Sending",
    sentMessage: "Message sent. I will reply soon.",
    errorMessage:
      "The message could not be sent. Try again or email me directly.",
    mailtoSubjectPrefix: "Portfolio message from",
    mailtoNameLabel: "Name",
    mailtoEmailLabel: "Email",
    mailtoMessageLabel: "Message",
    validation: {
      nameMin: "Enter your name.",
      nameMax: "Name must be at most 80 characters.",
      emailInvalid: "Enter a valid email address.",
      messageMin: "Write at least 10 characters.",
      messageMax: "Message must be at most 2000 characters.",
    },
  },
  footer: {
    socialNavAriaLabel: "Social links",
    emailLabel: "Email",
  },
  notFound: {
    title: "Page not found",
    backHome: "Go to the home page",
  },
};
