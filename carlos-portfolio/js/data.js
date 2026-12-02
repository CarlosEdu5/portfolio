/* ===== EDITE AQUI: todo o conteúdo do site mora neste arquivo ===== */
window.CE = window.CE || {};
CE.data = {
  name: "Carlos Eduardo",
  role: "Estudante de Engenharia de Software",
  goal: "Aspirante a Desenvolvedor Frontend",
  intro:
    "Estudo Engenharia de Software e estou construindo minha base em desenvolvimento web. Busco minha entrada na área de tecnologia, em desenvolvimento ou suporte.",
  interests: ["Desenvolvimento web", "Front-end", "Suporte em tecnologia"],
  traits: ["Proativo", "Trabalha bem em equipe", "Comunicação clara"],
  contact: {
    email: "elcarloseduardo3@gmail.com",
    phone: "+55 11 96433-0202",
    whatsapp: "5511964330202",
    linkedin: "https://www.linkedin.com/in/carlos-eduardo-95a13a302",
    github: "", // cole aqui o link do seu GitHub (ex.: 'https://github.com/seuusuario')
    formEndpoint: "", // cole aqui o link do Formspree/Web3Forms; vazio = abre seu app de e-mail
  },
  projects: [
    {
      id: "cantus-faber",
      name: "Cantus Faber",
      status: "Em andamento",
      desc: "Minha startup de desenvolvimento web, focada em landing pages. Marca, redes sociais e site próprios, em construção.",
      tech: ["HTML", "CSS", "JavaScript", "Cloudflare"],
      repo: "",
      demo: "",
      links: [{ label: "Instagram", url: "https://instagram.com/cantusfaber" }],
    },
    {
      id: "digital-universe",
      name: "Carlos Eduardo // Digital Universe",
      status: "Em desenvolvimento",
      desc: "Este portfólio: um universo interativo feito só com HTML, CSS e JavaScript puro, sem frameworks.",
      tech: ["HTML", "CSS", "JavaScript"],
      repo: "",
      demo: "",
      links: [],
    },
    /* para adicionar: copie um bloco acima, mude os campos e preencha repo/demo quando existirem */
  ],
  skills: [
    {
      id: "HTML",
      web: true,
      level: "Em aprendizado",
      know: "Estrutura de páginas web, usada nos meus projetos.",
      learn: "Curso de desenvolvimento web completo (em andamento).",
    },
    {
      id: "CSS",
      web: true,
      level: "Em aprendizado",
      know: "Estilo e layout das páginas dos meus projetos.",
      learn: "Curso de desenvolvimento web completo (em andamento).",
    },
    {
      id: "JavaScript",
      web: true,
      level: "Em aprendizado",
      know: "Interatividade nos meus projetos.",
      learn: "Curso de desenvolvimento web completo (em andamento).",
    },
    {
      id: "Python",
      level: "Básico",
      know: "Lógica de programação.",
      learn: "Certificado de lógica de programação concluído.",
    },
    {
      id: "Office",
      level: "Conhecimento prático",
      know: "Excel, pacote Office e Windows.",
      learn: "—",
    },
  ],
  experience: [
    {
      when: "Em andamento",
      title: "Fundador — Cantus Faber",
      text: "Estruturando uma startup de landing pages: marca, redes sociais e site.",
    },
    {
      when: "Período a confirmar",
      title: "Curso de aprendizagem — Saber Aprendizes (Jovem Aprendiz)",
      text: "Em equipe com muitos aprendizes, criava empresas fictícias e soluções para problemas propostos pelo instrutor, montando slides e apresentando.",
    },
  ],
  education: [
    {
      when: "Em andamento",
      title: "Engenharia de Software",
      text: "Graduação.",
    },
  ],
  languages: [
    ["Português", "Nativo"],
    ["Inglês", "Intermediário (técnico: leitura e escrita)"],
  ],
  certs: [
    {
      code: "CERT-01",
      title: "Lógica de Programação em Python",
      status: "Concluído",
    },
    {
      code: "CERT-02",
      title: "Desenvolvimento Web Completo",
      status: "Em andamento",
    },
  ],
};
CE.dests = [
  { id: "identidade", code: "01", label: "Identidade" },
  { id: "projetos", code: "02", label: "Projetos" },
  { id: "tecnologias", code: "03", label: "Tecnologias" },
  { id: "experiencia", code: "04", label: "Experiência" },
  { id: "educacao", code: "05", label: "Educação" },
  { id: "certificados", code: "06", label: "Certificados" },
  { id: "contato", code: "07", label: "Contato" },
  { id: "curriculo", code: "08", label: "Currículo" },
];
