/**
 * DADOS DE EXEMPLO: nomes, atividades e salas são inventados
 */
const estabelecimentos = [
  // --- ANDAR INTERMEDIÁRIO / TÉRREO ---
  {
    andar: "Interm.",
    sala: "Geral",
    nome: "Clínica Exemplo",
    desc: "Saúde e Bem-estar",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: "Interm.",
    sala: "Geral",
    nome: "Exemplo Advogados",
    desc: "Advocacia Especializada",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: "Interm.",
    sala: "Geral",
    nome: "Construtora Exemplo",
    desc: "Engenharia e Construção",
    cat: "Outros",
    vazia: false,
  },

  // --- 1º ANDAR ---
  {
    andar: 1,
    sala: "101",
    nome: "Dra. Aurora Exemplo",
    desc: "Cardiologia",
    cat: "Saúde",
    vazia: false,
  },
  { andar: 1, sala: "102", nome: "", desc: "", cat: "", vazia: true },
  {
    andar: 1,
    sala: "103",
    nome: "Dr. Breno Exemplo",
    desc: "Dermatologia",
    cat: "Saúde",
    vazia: false,
  },
  { andar: 1, sala: "104", nome: "", desc: "", cat: "", vazia: true },
  { andar: 1, sala: "105", nome: "", desc: "", cat: "", vazia: true },
  {
    andar: 1,
    sala: "106",
    nome: "Dra. Cecília Modelo / Dr. Damião Modelo",
    desc: "Pediatria",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 1,
    sala: "107",
    nome: "Elisa Amostra",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 1,
    sala: "108",
    nome: "Fabrício Amostra",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 1,
    sala: "109",
    nome: "Dra. Gina Fictícia",
    desc: "Psicologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 1,
    sala: "110",
    nome: "Estética Exemplo",
    desc: "Estética Avançada",
    cat: "Estética",
    vazia: false,
  },
  {
    andar: 1,
    sala: "111",
    nome: "Imobiliária Modelo",
    desc: "Serviços Imobiliários",
    cat: "Outros",
    vazia: false,
  },
  { andar: 1, sala: "112-115", nome: "", desc: "", cat: "", vazia: true },

  // --- 2º ANDAR ---
  { andar: 2, sala: "201", nome: "", desc: "", cat: "", vazia: true },
  {
    andar: 2,
    sala: "203-205",
    nome: "Laboratório Modelo",
    desc: "Exames Laboratoriais",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 2,
    sala: "206",
    nome: "Heitor Fictício",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 2,
    sala: "208",
    nome: "Dra. Iara Exemplo",
    desc: "Odontologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 2,
    sala: "210",
    nome: "Dr. Jonas Exemplo",
    desc: "Fisioterapia e Pilates",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 2,
    sala: "214",
    nome: "Dra. Kátia Modelo / Dr. Lauro Modelo",
    desc: "Oftalmologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 2,
    sala: "215",
    nome: "Mirela Amostra",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },

  // --- 3º ANDAR ---
  {
    andar: 3,
    sala: "302",
    nome: "Modelo & Amostra Advocacia",
    desc: "Advogados Associados",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 3,
    sala: "303",
    nome: "Nestor Amostra",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 3,
    sala: "305-306",
    nome: "Dra. Olívia Fictícia",
    desc: "Nutrição",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 3,
    sala: "307",
    nome: "Centro de Exames Amostra",
    desc: "Análises Clínicas e Exames",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 3,
    sala: "309",
    nome: "Plínio Fictício",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 3,
    sala: "311",
    nome: "Dra. Quitéria Exemplo",
    desc: "Neurologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 3,
    sala: "312",
    nome: "Ramiro Exemplo",
    desc: "Estética e Relaxamento",
    cat: "Estética",
    vazia: false,
  },
  {
    andar: 3,
    sala: "313",
    nome: "Selma Modelo",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 3,
    sala: "314",
    nome: "Dr. Tobias Modelo",
    desc: "Fonoaudiologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 3,
    sala: "315",
    nome: "Dra. Úrsula Amostra / Dr. Valdir Amostra",
    desc: "Ortopedia",
    cat: "Saúde",
    vazia: false,
  },

  // --- 4º ANDAR ---
  {
    andar: 4,
    sala: "401",
    nome: "Dra. Wanda Fictícia",
    desc: "Ginecologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 4,
    sala: "403",
    nome: "Clínica Fictícia",
    desc: "Consultórios",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 4,
    sala: "405-406",
    nome: "Dr. Xavier Fictício",
    desc: "Psiquiatria",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 4,
    sala: "407-408",
    nome: "Yara Exemplo",
    desc: "Estética e Relaxamento",
    cat: "Estética",
    vazia: false,
  },
  {
    andar: 4,
    sala: "409",
    nome: "Agência Amostra",
    desc: "Publicidade e Marketing",
    cat: "Outros",
    vazia: false,
  },
  {
    andar: 4,
    sala: "411",
    nome: "Zeca Exemplo",
    desc: "Estética e Relaxamento",
    cat: "Estética",
    vazia: false,
  },
  {
    andar: 4,
    sala: "414",
    nome: "Amélia Modelo",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },

  // --- 5º ANDAR ---
  {
    andar: 5,
    sala: "501-502",
    nome: "Escola Exemplo",
    desc: "Escola de Tecnologia",
    cat: "Educação",
    vazia: false,
  },
  {
    andar: 5,
    sala: "505",
    nome: "Contabilidade Fictícia",
    desc: "Assessoria Contábil",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 5,
    sala: "506",
    nome: "Dr. Baltazar Modelo",
    desc: "Clínica Médica",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 5,
    sala: "507",
    nome: "Dra. Celina Amostra / Dr. Dirceu Amostra",
    desc: "Endocrinologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 5,
    sala: "508",
    nome: "Dra. Dalva Fictícia",
    desc: "Cardiologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 5,
    sala: "509",
    nome: "Evaristo Fictício",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 5,
    sala: "512",
    nome: "Clínica Exemplo 2",
    desc: "Saúde e Bem-estar",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 5,
    sala: "513",
    nome: "Dra. Estela Exemplo",
    desc: "Dermatologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 5,
    sala: "514-515",
    nome: "Gaspar Exemplo",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },

  // --- 6º ANDAR ---
  {
    andar: 6,
    sala: "603",
    nome: "Dra. Filomena Modelo",
    desc: "Pediatria",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 6,
    sala: "604",
    nome: "Horácio Modelo",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 6,
    sala: "605",
    nome: "Dra. Guiomar Amostra / Dr. Ícaro Amostra",
    desc: "Psicologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 6,
    sala: "607-608",
    nome: "Dra. Hilda Fictícia",
    desc: "Odontologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 6,
    sala: "609",
    nome: "Jacinto Fictício",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 6,
    sala: "611",
    nome: "Laboratório Modelo 2",
    desc: "Exames Laboratoriais",
    cat: "Saúde",
    vazia: false,
  },

  // --- 7º ANDAR ---
  {
    andar: 7,
    sala: "701",
    nome: "Dra. Inês Exemplo",
    desc: "Fisioterapia e Pilates",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 7,
    sala: "702",
    nome: "Dr. Lineu Exemplo",
    desc: "Oftalmologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 7,
    sala: "703",
    nome: "Dra. Jurema Modelo / Dr. Moacir Modelo",
    desc: "Nutrição",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 7,
    sala: "704",
    nome: "Dra. Leonor Amostra",
    desc: "Neurologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 7,
    sala: "705-708",
    nome: "Centro de Exames Amostra 2",
    desc: "Análises Clínicas e Exames",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 7,
    sala: "710",
    nome: "Dr. Norberto Amostra",
    desc: "Fonoaudiologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 7,
    sala: "711",
    nome: "Exemplo Advogados 2",
    desc: "Advocacia Especializada",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 7,
    sala: "712",
    nome: "Dra. Marlene Fictícia",
    desc: "Ortopedia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 7,
    sala: "713",
    nome: "Dr. Otacílio Fictício / Dra. Noêmia Exemplo",
    desc: "Ginecologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 7,
    sala: "715",
    nome: "Dr. Quirino Exemplo",
    desc: "Psiquiatria",
    cat: "Saúde",
    vazia: false,
  },

  // --- 8º ANDAR ---
  {
    andar: 8,
    sala: "801",
    nome: "Aurora Amostra",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 8,
    sala: "802",
    nome: "Clínica Fictícia 2",
    desc: "Consultórios",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 8,
    sala: "803",
    nome: "Dr. Breno Amostra",
    desc: "Clínica Médica",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 8,
    sala: "806",
    nome: "Dra. Cecília Fictícia",
    desc: "Endocrinologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 8,
    sala: "807",
    nome: "Damião Fictício",
    desc: "Estética e Relaxamento",
    cat: "Estética",
    vazia: false,
  },
  {
    andar: 8,
    sala: "809",
    nome: "Dra. Elisa Exemplo / Dr. Fabrício Exemplo",
    desc: "Cardiologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 8,
    sala: "810",
    nome: "Dra. Gina Modelo",
    desc: "Dermatologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 8,
    sala: "811",
    nome: "Clínica Exemplo 3",
    desc: "Saúde e Bem-estar",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 8,
    sala: "812",
    nome: "Dr. Heitor Modelo",
    desc: "Pediatria",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 8,
    sala: "813",
    nome: "Cooperativa Fictícia",
    desc: "Cooperativa",
    cat: "Outros",
    vazia: false,
  },
  {
    andar: 8,
    sala: "814",
    nome: "Dra. Iara Amostra",
    desc: "Psicologia",
    cat: "Saúde",
    vazia: false,
  },

  // --- 9º ANDAR ---
  {
    andar: 9,
    sala: "901",
    nome: "Dr. Jonas Amostra / Dra. Kátia Fictícia",
    desc: "Odontologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 9,
    sala: "902",
    nome: "Dr. Lauro Fictício",
    desc: "Fisioterapia e Pilates",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 9,
    sala: "903",
    nome: "Laboratório Modelo 3",
    desc: "Exames Laboratoriais",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 9,
    sala: "909",
    nome: "Mirela Exemplo",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 9,
    sala: "910",
    nome: "Nestor Exemplo",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 9,
    sala: "911",
    nome: "Dra. Olívia Modelo",
    desc: "Oftalmologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 9,
    sala: "913",
    nome: "Dr. Plínio Modelo",
    desc: "Nutrição",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 9,
    sala: "914",
    nome: "Construtora Exemplo 2",
    desc: "Engenharia e Construção",
    cat: "Outros",
    vazia: false,
  },
  {
    andar: 9,
    sala: "915",
    nome: "Dra. Quitéria Amostra / Dr. Ramiro Amostra",
    desc: "Neurologia",
    cat: "Saúde",
    vazia: false,
  },

  // --- 10º ANDAR ---
  {
    andar: 10,
    sala: "1001",
    nome: "Dra. Selma Fictícia",
    desc: "Fonoaudiologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 10,
    sala: "1002",
    nome: "Centro de Exames Amostra 3",
    desc: "Análises Clínicas e Exames",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 10,
    sala: "1005",
    nome: "Dr. Tobias Fictício",
    desc: "Ortopedia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 10,
    sala: "1007",
    nome: "Dra. Úrsula Exemplo",
    desc: "Ginecologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 10,
    sala: "1009",
    nome: "Dr. Valdir Exemplo / Dra. Wanda Modelo",
    desc: "Psiquiatria",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 10,
    sala: "1010",
    nome: "Dr. Xavier Modelo",
    desc: "Clínica Médica",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 10,
    sala: "1013",
    nome: "Clínica Fictícia 3",
    desc: "Consultórios",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 10,
    sala: "1015",
    nome: "Dra. Yara Amostra",
    desc: "Endocrinologia",
    cat: "Saúde",
    vazia: false,
  },

  // --- 11º ANDAR ---
  {
    andar: 11,
    sala: "1103",
    nome: "Imobiliária Modelo 2",
    desc: "Serviços Imobiliários",
    cat: "Outros",
    vazia: false,
  },
  {
    andar: 11,
    sala: "1104",
    nome: "Dr. Zeca Amostra",
    desc: "Cardiologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 11,
    sala: "1105",
    nome: "Dra. Amélia Fictícia / Dr. Baltazar Fictício",
    desc: "Dermatologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 11,
    sala: "1106",
    nome: "Dra. Celina Exemplo",
    desc: "Pediatria",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 11,
    sala: "1108",
    nome: "Clínica Exemplo 4",
    desc: "Saúde e Bem-estar",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 11,
    sala: "1109",
    nome: "Dr. Dirceu Exemplo",
    desc: "Psicologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 11,
    sala: "1110",
    nome: "Dra. Dalva Modelo",
    desc: "Odontologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 11,
    sala: "1111",
    nome: "Dr. Evaristo Modelo / Dra. Estela Amostra",
    desc: "Fisioterapia e Pilates",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 11,
    sala: "1112",
    nome: "Dr. Gaspar Amostra",
    desc: "Oftalmologia",
    cat: "Saúde",
    vazia: false,
  },

  // --- 12º ANDAR ---
  {
    andar: 12,
    sala: "1202-1203",
    nome: "Laboratório Modelo 4",
    desc: "Exames Laboratoriais",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 12,
    sala: "1205",
    nome: "Filomena Fictícia",
    desc: "Advocacia",
    cat: "Direito",
    vazia: false,
  },
  {
    andar: 12,
    sala: "1206",
    nome: "Dr. Horácio Fictício",
    desc: "Nutrição",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 12,
    sala: "1207-1208",
    nome: "Agência Amostra 2",
    desc: "Publicidade e Marketing",
    cat: "Outros",
    vazia: false,
  },
  {
    andar: 12,
    sala: "1211",
    nome: "Dra. Guiomar Exemplo",
    desc: "Neurologia",
    cat: "Saúde",
    vazia: false,
  },
  {
    andar: 12,
    sala: "1212",
    nome: "Dr. Ícaro Exemplo / Dra. Hilda Modelo",
    desc: "Fonoaudiologia",
    cat: "Saúde",
    vazia: false,
  },
  { andar: 12, sala: "1213-1215", nome: "", desc: "", cat: "", vazia: true },

  // --- 6º ANDAR ---
  { andar: 6, sala: "612-615", nome: "", desc: "", cat: "", vazia: true },

  // --- 1º ANDAR ---
  { andar: 1, sala: "112-115", nome: "", desc: "", cat: "", vazia: true },
];

/**
 * LÓGICA DO DIRETÓRIO
 */
window.onload = () => {
  configurarTema();
  exibirSkeletons();
  setTimeout(() => renderizarCards(estabelecimentos), 1000);
};

function renderizarCards(lista) {
  const container = document.getElementById("directory");

  // Ordenar por Andar (Maior para Menor)
  const listaOrdenada = [...lista].sort((a, b) => {
    if (a.andar === "Interm.") return 1;
    if (b.andar === "Interm.") return -1;
    return b.andar - a.andar;
  });

  if (listaOrdenada.length === 0) {
    container.innerHTML = `<p class="empty-msg">Nenhum resultado para esta busca.</p>`;
    return;
  }

  container.innerHTML = listaOrdenada
    .map((item, index) => {
      const nomeFinal = item.vazia ? "SALA DISPONÍVEL" : item.nome;
      const descFinal = item.vazia
        ? "Excelente oportunidade para o seu negócio. Entre em contato com a administração!"
        : item.desc;
      const seloFinal = item.vazia ? "Vazia" : item.cat;
      const classeExtra = item.vazia ? "card-vazia" : "";
      const labelAndar =
        typeof item.andar === "number" ? `${item.andar}º Andar` : item.andar;

      return `
            <article class="card ${classeExtra}" style="animation-delay: ${index * 0.02}s">
                <span class="floor">${labelAndar} - Sala ${item.sala}</span>
                <h3>${nomeFinal}</h3>
                <p>${descFinal}</p>
                <span class="badge">${seloFinal}</span>
            </article>
        `;
    })
    .join("");
}

function buscar() {
  const termo = normalizar(document.getElementById("searchInput").value);
  const resultados = estabelecimentos.filter((e) => {
    const conteudo = normalizar(
      `${e.nome} ${e.desc} ${e.sala} ${e.cat} ${e.andar}`,
    );
    return conteudo.includes(termo);
  });
  renderizarCards(resultados);
}

function filter(categoria, btn) {
  ativarBotao(btn);
  if (categoria === "todos") {
    renderizarCards(estabelecimentos);
  } else {
    const filtrados = estabelecimentos.filter(
      (e) => !e.vazia && e.cat.toLowerCase() === categoria.toLowerCase(),
    );
    renderizarCards(filtrados);
  }
}

function filterVazias(btn) {
  ativarBotao(btn);
  const vazias = estabelecimentos.filter((e) => e.vazia);
  renderizarCards(vazias);
}

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function ativarBotao(btn) {
  document
    .querySelectorAll(".filter-btn")
    .forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
}

function configurarTema() {
  const btn = document.getElementById("theme-toggle");
  const aplicar = (t) => {
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem("theme", t);
  };
  const salvo = localStorage.getItem("theme") || "light";
  aplicar(salvo);
  btn.addEventListener("click", () => {
    const atual = document.documentElement.getAttribute("data-theme");
    aplicar(atual === "dark" ? "light" : "dark");
  });
}

function exibirSkeletons() {
  const container = document.getElementById("directory");
  container.innerHTML = Array(8)
    .fill('<div class="card-skeleton"></div>')
    .join("");
}
