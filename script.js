// ELEMENTOS
const live = document.getElementById("aria-live");
const btnToggle = document.getElementById("toggle-acessibilidade");
const btnContraste = document.getElementById("contraste");
const btnAumentar = document.getElementById("aumentar");
const btnDiminuir = document.getElementById("diminuir");
const btnResetar = document.getElementById("resetar");

// ESTADO
let acessibilidadeAtiva = true;
let tamanhoFonte = 100;

// CRIAR CONTEXTO DE ÁUDIO
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function tocarBeep() {
  if (!acessibilidadeAtiva) return;
  // cria oscilador e nodo de ganho
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(440, audioCtx.currentTime);
  gain.gain.value = 0.05;

  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.05);
}

function anunciar(texto) {
  live.textContent = "";
  setTimeout(() => { live.textContent = texto; }, 100);
}

// INICIALIZAÇÃO
const salvo = localStorage.getItem("acessibilidade");
if (salvo !== null) {
  acessibilidadeAtiva = salvo === "true";
}
atualizarEstado();

// FUNÇÕES DE CONTROLE
function atualizarEstado() {
  btnToggle.setAttribute("aria-pressed", acessibilidadeAtiva);
  btnToggle.textContent = acessibilidadeAtiva
    ? "Acessibilidade ativada"
    : "Acessibilidade desativada";

  document.body.classList.toggle("acessibilidade-ativa", acessibilidadeAtiva);

  anunciar(
    acessibilidadeAtiva
      ? "Ferramentas de acessibilidade ativadas"
      : "Ferramentas de acessibilidade desativadas"
  );
}


function aplicarFonte() {
  document.documentElement.style.fontSize = tamanhoFonte + "%";
}

// EVENTOS
btnToggle.onclick = () => {
  acessibilidadeAtiva = !acessibilidadeAtiva;
  localStorage.setItem("acessibilidade", acessibilidadeAtiva);
  atualizarEstado();
  tocarBeep();
};

btnAumentar.onclick = () => {
  if (!acessibilidadeAtiva) return;
  tamanhoFonte = Math.min(tamanhoFonte + 10, 200);
  aplicarFonte();
  anunciar("Fonte aumentada");
  tocarBeep();
};

btnDiminuir.onclick = () => {
  if (!acessibilidadeAtiva) return;
  tamanhoFonte = Math.max(tamanhoFonte - 10, 70);
  aplicarFonte();
  anunciar("Fonte diminuída");
  tocarBeep();
};

btnResetar.onclick = () => {
  if (!acessibilidadeAtiva) return;
  tamanhoFonte = 100;
  aplicarFonte();
  anunciar("Fonte restaurada");
  tocarBeep();
};

btnContraste.onclick = () => {
  if (!acessibilidadeAtiva) return;
  const ativo = document.body.classList.toggle("alto-contraste");
  btnContraste.setAttribute("aria-pressed", ativo);
  anunciar(ativo ? "Alto contraste ativado" : "Alto contraste desativado");
  tocarBeep();
};

// SONS EM CLIQUES E FOCO
document.addEventListener("click", (e) => {
  if (!acessibilidadeAtiva) return;
  if (e.target.closest("a, button, input, select, textarea")) {
    tocarBeep();
  }
});

document.addEventListener("focusin", (e) => {
  if (!acessibilidadeAtiva) return;
  if (e.target.matches("a, button, input, select, textarea")) {
    tocarBeep();
  }
});

const fabToggle = document.getElementById("fab-toggle");
const menu = document.getElementById("menu-acessibilidade");

function abrirMenu() {
  menu.classList.remove("menu-fechado");
  menu.classList.add("menu-aberto");
  fabToggle.setAttribute("aria-expanded", "true");
  menu.querySelector("button")?.focus();
  tocarBeep();
}

function fecharMenu() {
  menu.classList.remove("menu-aberto");
  menu.classList.add("menu-fechado");
  fabToggle.setAttribute("aria-expanded", "false");
  fabToggle.focus();
  tocarBeep();
}

fabToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  const aberto = menu.classList.contains("menu-aberto");
  if (aberto) fecharMenu();
  else abrirMenu();
});

document.addEventListener("click", (e) => {
  if (!menu.contains(e.target) && e.target !== fabToggle) {
    fecharMenu();
  }
});

const btnPular = document.getElementById("pular-conteudo");

btnPular.onclick = () => {
  const alvo = document.getElementById("conteudo");
  alvo.setAttribute("tabindex", "-1");
  alvo.focus({ preventScroll: true });
  alvo.scrollIntoView({ behavior: "smooth" });
  anunciar("Pulando para o conteúdo");
  tocarBeep();
  fecharMenu();
};


document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fecharMenu();
});
const linksMenu = document.querySelectorAll("nav a[href^='#']");
const linkInicio = document.querySelector("nav a[href='#conteudo']");

function atualizarMenuAtivo() {
  let algumAtivo = false;
  const ponto = window.innerHeight * 0.4;

  linksMenu.forEach(link => {
    const id = link.getAttribute("href");
    if (id === "#conteudo") return;

    const sec = document.querySelector(id);
    if (!sec) return;

    const rect = sec.getBoundingClientRect();
    const ativo = rect.top <= ponto && rect.bottom >= ponto;

    link.classList.toggle("ativo", ativo);
    if (ativo) algumAtivo = true;
  });

  if (!algumAtivo) {
    linkInicio.classList.add("ativo");
  } else {
    linkInicio.classList.remove("ativo");
  }
}

window.addEventListener("scroll", atualizarMenuAtivo);
window.addEventListener("load", atualizarMenuAtivo);
