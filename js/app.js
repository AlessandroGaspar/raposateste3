import {
  abrirConfiguracaoInicial,
  salvarConfiguracaoInicial,
  selecionarTipoPagamento,
  proximoStepConfig
} from "./configuracaoInicial.js";

import {
  abrirMenu,
  fecharMenu,
  alternarMenu
} from "./menu.js";

import {
  salvarMovimentacoes,
  carregarMovimentacoes,
  carregarConfiguracaoVales,
  salvarConfiguracaoVales
} from "./database.js";

import {
  criarMovimentacaoInicial,
  atualizarTela,
  calcularSaldoAtual
} from "./dashboard.js";

import {
  abrirModalAdicionar,
  abrirModalDescontar,
  fecharModal,
  salvarModal
} from "./modal.js";

import {
  fazerLogin,
  criarConta,
  deslogar,
  observarLogin,
  mostrarLogin,
  mostrarCadastro,
  recuperarSenha
} from "./login.js";

import { mostrarToast } from "./toast.js";

import {
  abrirConfiguracoesVales,
  fecharConfiguracoesVales,
  selecionarTipoConfigVales,
  pegarDadosConfiguracoesVales
} from "./configuracoesVales.js";

let movimentacoes = JSON.parse(localStorage.getItem("movimentacoesRaposa")) || [];
let usuarioAtual = null;
let configVales = null;

const splashScreen = document.getElementById("splashScreen");

function esconderSplash() {
    splashScreen.classList.add("escondido");
}

function salvarLocal() {
  localStorage.setItem("movimentacoesRaposa", JSON.stringify(movimentacoes));
}

function salvar() {
  salvarLocal();

  if (usuarioAtual) {
    salvarMovimentacoes(usuarioAtual.uid, movimentacoes);
  }
}

if (movimentacoes.length === 0) {
  movimentacoes = criarMovimentacaoInicial();
  salvarLocal();
}

observarLogin((usuario) => {
  const telaLogin = document.getElementById("telaLogin");
  const app = document.getElementById("app");

  if (usuario) {
    usuarioAtual = usuario;

    const nomeUsuario = usuario.displayName || "Usuário";
    const saudacao = document.getElementById("saudacaoUsuario");

    if (saudacao) {
      saudacao.innerText = `Olá, ${nomeUsuario} 👋`;
    }

    carregarConfiguracaoVales(usuario.uid, (configuracao) => {
      if (!configuracao) {
  abrirConfiguracaoInicial();
  telaLogin.style.display = "none";
  app.style.display = "none";
  return;
}

configVales = configuracao;

      carregarMovimentacoes(usuario.uid, (dados) => {
        if (dados) {
          movimentacoes = Array.isArray(dados) ? dados : Object.values(dados);
        } else {
          movimentacoes = [];
          salvar();
        }

        salvarLocal();
       atualizarTela(movimentacoes, configVales);
       aplicarEstadoValores();

        telaLogin.style.display = "none";
        app.style.display = "block";
        esconderSplash();
      });
    });

  } else {
    usuarioAtual = null;
    telaLogin.style.display = "flex";
    app.style.display = "none";
    esconderSplash();   
  }
});

function atualizarSubtitulo() {
  const subtitulo = document.getElementById("subtituloDinamico");
  const hora = new Date().getHours();

  if (!subtitulo) return;

  if (hora >= 5 && hora < 12) {
    subtitulo.innerText = "Bom dia! Pronto para organizar seus vales?";
  } else if (hora >= 12 && hora < 18) {
    subtitulo.innerText = "Boa tarde! Vamos acompanhar sua próxima quinzena?";
  } else {
    subtitulo.innerText = "Boa noite! Veja como estão seus vales hoje.";
  }
}

atualizarSubtitulo();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("../service-worker.js")
    .then(() => console.log("Service Worker registrado com sucesso!"))
    .catch((erro) => console.log("Erro ao registrar Service Worker:", erro));
}

let eventoInstalacao;

const areaInstalarApp = document.getElementById("areaInstalarApp");
const btnInstalarApp = document.getElementById("btnInstalarApp");

function appJaInstalado() {
  return window.matchMedia("(display-mode: standalone)").matches 
    || window.navigator.standalone === true;
}

if (areaInstalarApp && btnInstalarApp) {
  if (appJaInstalado()) {
    areaInstalarApp.style.display = "none";
  } else {
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      eventoInstalacao = event;
      areaInstalarApp.style.display = "block";
    });
  }

  btnInstalarApp.addEventListener("click", async () => {
    if (!eventoInstalacao) return;

    eventoInstalacao.prompt();

    const resultado = await eventoInstalacao.userChoice;

    if (resultado.outcome === "accepted") {
      areaInstalarApp.style.display = "none";
    }

    eventoInstalacao = null;
  });

  window.addEventListener("appinstalled", () => {
    areaInstalarApp.style.display = "none";
  });
}

function resetarSistema() {
  const confirmar = confirm("Tem certeza que deseja resetar tudo?");

  if (confirmar) {
    movimentacoes = criarMovimentacaoInicial();
    salvar();
    atualizarTela(movimentacoes, configVales);
    mostrarToast("Sistema resetado com sucesso!");
  }
}

let valoresOcultos = localStorage.getItem("valoresOcultosRaposa") === "true";

function alternarValores() {
  valoresOcultos = !valoresOcultos;
  localStorage.setItem("valoresOcultosRaposa", valoresOcultos);

  aplicarEstadoValores();

  const botao = document.getElementById("btnOcultarValores");

  botao.innerHTML = valoresOcultos
    ? '<i data-lucide="eye-off"></i>'
    : '<i data-lucide="eye"></i>';

  lucide.createIcons();
}

function aplicarEstadoValores() {
  const elementos = [
    "saldoAtual",
    "proximaQuinzena",
    "dataNormalizacao",
    "tempoRestante",
    "sobraFinal",
    "historico"
  ];

  elementos.forEach((id) => {
    const elemento = document.getElementById(id);
    if (!elemento) return;

    if (valoresOcultos) {
      if (elemento.innerText !== "****") {
        elemento.dataset.valorReal = elemento.innerText;
      }

      elemento.innerText = "****";
    } else {
      if (elemento.dataset.valorReal) {
        elemento.innerText = elemento.dataset.valorReal;
      }
    }
  });
}

function abrirHistorico() {
  fecharMenu();
  document.getElementById("telaHistorico").classList.remove("escondido");
}

function fecharHistorico() {
  document.getElementById("telaHistorico").classList.add("escondido");
}

window.abrirHistorico = abrirHistorico;
window.fecharHistorico = fecharHistorico;

window.alternarValores = alternarValores;

window.abrirMenu = abrirMenu;
window.fecharMenu = fecharMenu;
window.alternarMenu = alternarMenu;

window.salvarModal = () => salvarModal(movimentacoes, salvar, atualizarTela, configVales);
window.fecharModal = fecharModal;
window.abrirModalAdicionar = abrirModalAdicionar;
window.abrirModalDescontar = abrirModalDescontar;

window.fazerLogin = fazerLogin;
window.criarConta = () => criarConta(movimentacoes);
window.deslogar = deslogar;
window.mostrarLogin = mostrarLogin;
window.mostrarCadastro = mostrarCadastro;

window.resetarSistema = resetarSistema;

window.recuperarSenha = recuperarSenha;

window.selecionarTipoPagamento = selecionarTipoPagamento;
window.proximoStepConfig = proximoStepConfig;
window.salvarConfiguracaoInicial = () => {
  if (!usuarioAtual) return;

  salvarConfiguracaoInicial(usuarioAtual.uid, (configuracao) => {
    configVales = configuracao;

    movimentacoes = [
      {
        tipo: "entrada",
        valor: configuracao.totalInicial,
        data: new Date().toISOString().split("T")[0],
        descricao: "Valor inicial dos vales"
      }
    ];

    salvar();
    atualizarTela(movimentacoes, configVales);
    aplicarEstadoValores();

    document.getElementById("app").style.display = "block";
    document.getElementById("configInicial").classList.add("escondido");
  });
};

window.abrirConfiguracoesVales = () => {
  fecharMenu();

  abrirConfiguracoesVales(
    configVales,
    calcularSaldoAtual(movimentacoes, configVales)
  );
};

window.fecharConfiguracoesVales = fecharConfiguracoesVales;
window.selecionarTipoConfigVales = selecionarTipoConfigVales;

window.salvarConfiguracoesValesTela = async () => {
  if (!usuarioAtual) return;

  const dados = pegarDadosConfiguracoesVales();

  if (!dados) return;

  configVales = {
    ...configVales,
    ...dados.configuracao
  };

  movimentacoes = [
    {
      tipo: "entrada",
      valor: dados.saldoAtual,
      data: new Date().toISOString().split("T")[0],
      descricao: "Saldo ajustado nas configurações"
    }
  ];

  salvar();
  await salvarConfiguracaoVales(usuarioAtual.uid, configVales);
  await salvarMovimentacoes(usuarioAtual.uid, movimentacoes);

  salvarLocal();

  atualizarTela(movimentacoes, configVales);

  document.querySelectorAll("[data-valor-real]").forEach((el) => {
    delete el.dataset.valorReal;
  });

  aplicarEstadoValores();

  fecharConfiguracoesVales();
  mostrarToast("Configurações atualizadas!");
};

lucide.createIcons();