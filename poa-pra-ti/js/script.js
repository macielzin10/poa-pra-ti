document.addEventListener("DOMContentLoaded", () => {
  const CHAVE_FAVORITOS = "poa_pra_ti_favoritos_v1";
  const CHAVE_USUARIO = "poa_pra_ti_usuario_v1";

  // --- 1. ACESSO / LOGIN DO USUÁRIO ---
  const btnToggleLogin = document.getElementById("btn-toggle-login");
  const painelLogin = document.getElementById("painel-login");
  const formLogin = document.getElementById("form-login");
  const inputUsuario = document.getElementById("login-usuario");
  const inputSenha = document.getElementById("login-senha");
  const statusUsuario = document.getElementById("status-usuario");

  function carregarUsuario() {
    try {
      const salvo = localStorage.getItem(CHAVE_USUARIO);
      if (!salvo) return;
      const dados = JSON.parse(salvo);
      if (dados && dados.usuario) {
        if (btnToggleLogin) {
          btnToggleLogin.textContent = `Olá, ${dados.usuario.split("@")[0]}`;
        }
        if (statusUsuario) {
          statusUsuario.textContent = `Sessão ativa: ${dados.usuario} • Filtro por preço, data, hora, local e categoria`;
        }
        if (inputUsuario) {
          inputUsuario.value = dados.usuario;
        }
      }
    } catch (err) {
      console.error("Erro ao ler usuário do localStorage:", err);
    }
  }

  if (btnToggleLogin && painelLogin) {
    btnToggleLogin.addEventListener("click", () => {
      painelLogin.classList.toggle("aberto");
      if (painelLogin.classList.contains("aberto") && inputUsuario) {
        inputUsuario.focus();
      }
    });
  }

  if (formLogin) {
    formLogin.addEventListener("submit", (e) => {
      e.preventDefault();
      const usuario = inputUsuario ? inputUsuario.value.trim() : "";
      if (!usuario) return;

      try {
        localStorage.setItem(CHAVE_USUARIO, JSON.stringify({ usuario }));
      } catch (err) {
        console.error("Erro ao salvar usuário:", err);
      }

      carregarUsuario();
      if (inputSenha) inputSenha.value = "";
      if (painelLogin) painelLogin.classList.remove("aberto");
    });
  }

  carregarUsuario();

  // --- 2. FAVORITOS (INDEX E PÁGINAS DE EVENTO) ---
  function obterFavoritos() {
    try {
      const raw = localStorage.getItem(CHAVE_FAVORITOS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function salvarFavoritos(lista) {
    try {
      localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(lista));
    } catch (err) {
      console.error("Erro ao salvar favoritos:", err);
    }
  }

  function atualizarBotoesFavorito() {
    const favoritos = obterFavoritos();
    const botoes = document.querySelectorAll("[data-fav]");

    botoes.forEach((btn) => {
      const idEvento = btn.getAttribute("data-fav");
      const ehFavorito = favoritos.includes(idEvento);
      const ehDetalhe = btn.closest(".acoes-interna") !== null;

      btn.classList.toggle("ativo", ehFavorito);
      if (ehFavorito) {
        btn.textContent = ehDetalhe ? "★ Favoritado" : "★ Favoritado";
      } else {
        btn.textContent = ehDetalhe ? "☆ Favoritar evento" : "☆ Favoritar";
      }
    });
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-fav]");
    if (!btn) return;

    const idEvento = btn.getAttribute("data-fav");
    if (!idEvento) return;

    let favoritos = obterFavoritos();
    if (favoritos.includes(idEvento)) {
      favoritos = favoritos.filter((item) => item !== idEvento);
    } else {
      favoritos.push(idEvento);
    }

    salvarFavoritos(favoritos);
    atualizarBotoesFavorito();
  });

  atualizarBotoesFavorito();

  // --- 3. FILTROS DE EVENTOS (INDEX.HTML) ---
  const cards = Array.from(document.querySelectorAll(".evento-card"));
  const filtroPreco = document.getElementById("filtro-preco");
  const filtroCategoria = document.getElementById("filtro-categoria");
  const filtroData = document.getElementById("filtro-data");
  const filtroHora = document.getElementById("filtro-hora");
  const filtroLocal = document.getElementById("filtro-local");
  const btnLimparFiltros = document.getElementById("btn-limpar-filtros");
  const contadorEventos = document.getElementById("contador-eventos");
  const mensagemVazia = document.getElementById("mensagem-vazia");

  function normalizarTexto(texto) {
    return (texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function aplicarFiltros() {
    if (!cards.length) return;

    const precoSelecionado = filtroPreco ? filtroPreco.value : "todos";
    const categoriaSelecionada = filtroCategoria ? filtroCategoria.value : "todas";
    const dataSelecionada = filtroData ? filtroData.value : "";
    const horaSelecionada = filtroHora ? filtroHora.value : "";
    const localDigitado = normalizarTexto(filtroLocal ? filtroLocal.value : "");

    let visiveis = 0;

    cards.forEach((card) => {
      const preco = card.getAttribute("data-preco") || "";
      const categoria = card.getAttribute("data-categoria") || "";
      const data = card.getAttribute("data-data") || "";
      const hora = card.getAttribute("data-hora") || "";
      const local = normalizarTexto(card.getAttribute("data-local") || "");
      const titulo = normalizarTexto(card.querySelector("h3")?.textContent || "");

      let corresponde = true;

      if (precoSelecionado !== "todos" && preco !== precoSelecionado) {
        corresponde = false;
      }

      if (categoriaSelecionada !== "todas" && categoria !== categoriaSelecionada) {
        corresponde = false;
      }

      if (dataSelecionada && data !== dataSelecionada) {
        corresponde = false;
      }

      if (horaSelecionada && hora && hora < horaSelecionada) {
        corresponde = false;
      }

      if (localDigitado && !local.includes(localDigitado) && !titulo.includes(localDigitado)) {
        corresponde = false;
      }

      card.style.display = corresponde ? "" : "none";
      if (corresponde) visiveis++;
    });

    if (contadorEventos) {
      contadorEventos.textContent =
        visiveis === 1 ? "Exibindo 1 evento" : `Exibindo ${visiveis} eventos`;
    }

    if (mensagemVazia) {
      mensagemVazia.style.display = visiveis === 0 ? "block" : "none";
    }
  }

  [filtroPreco, filtroCategoria, filtroData, filtroHora, filtroLocal].forEach((campo) => {
    if (campo) {
      campo.addEventListener("input", aplicarFiltros);
      campo.addEventListener("change", aplicarFiltros);
    }
  });

  if (btnLimparFiltros) {
    btnLimparFiltros.addEventListener("click", () => {
      if (filtroPreco) filtroPreco.value = "todos";
      if (filtroCategoria) filtroCategoria.value = "todas";
      if (filtroData) filtroData.value = "";
      if (filtroHora) filtroHora.value = "";
      if (filtroLocal) filtroLocal.value = "";
      aplicarFiltros();
    });
  }

  aplicarFiltros();
});