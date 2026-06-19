import {
  salvarConfiguracaoVales
} from "./database.js";

import { mostrarToast } from "./toast.js";

let tipoPagamento = "quinzenal";

let etapaAtual = 1;

export function proximoStepConfig() {

    document
        .getElementById(`step${etapaAtual}`)
        .classList.remove("ativo");

    etapaAtual++;

    document
        .getElementById(`step${etapaAtual}`)
        .classList.add("ativo");

}

export function selecionarTipoPagamento(tipo){

    tipoPagamento = tipo;

    document.getElementById("btnQuinzenal").classList.remove("ativo");
    document.getElementById("btnMensal").classList.remove("ativo");

    if(tipo === "quinzenal"){

        document.getElementById("btnQuinzenal").classList.add("ativo");

        document.getElementById("areaDiasQuinzenal").classList.remove("escondido");
        document.getElementById("areaDiasMensal").classList.add("escondido");

    }else{

        document.getElementById("btnMensal").classList.add("ativo");

        document.getElementById("areaDiasMensal").classList.remove("escondido");
        document.getElementById("areaDiasQuinzenal").classList.add("escondido");

    }

    proximoStepConfig();

}

export function abrirConfiguracaoInicial(){

    document
        .getElementById("configInicial")
        .classList.remove("escondido");

}

export function fecharConfiguracaoInicial(){

    document
        .getElementById("configInicial")
        .classList.add("escondido");

}

export async function salvarConfiguracaoInicial(uid, callbackFinalizar) {
  const totalInicial = Number(document.getElementById("configTotalInicial").value);
  const valorPagamento = Number(document.getElementById("configValorPagamento").value);

  let diasPagamento = [];

  if (tipoPagamento === "quinzenal") {
    const dia1 = Number(document.getElementById("configDia1").value);
    const dia2 = Number(document.getElementById("configDia2").value);

    if (dia1 <= 0 || dia2 <= 0 || dia1 > 31 || dia2 > 31) {
      mostrarToast("Informe dias válidos.", "alerta");
      return;
    }

    diasPagamento = [dia1, dia2];
  }

  if (tipoPagamento === "mensal") {
    const diaMensal = Number(document.getElementById("configDiaMensal").value);

    if (diaMensal <= 0 || diaMensal > 31) {
      mostrarToast("Informe um dia válido.", "alerta");
      return;
    }

    diasPagamento = [diaMensal];
  }

  if (totalInicial < 0 || valorPagamento <= 0) {
    mostrarToast("Preencha os valores corretamente.", "alerta");
    return;
  }

  const configuracao = {
    totalInicial,
    valorPagamento,
    tipoPagamento,
    diasPagamento,
    criadoEm: new Date().toISOString()
  };

  await salvarConfiguracaoVales(uid, configuracao);

  fecharConfiguracaoInicial();

  if (callbackFinalizar) {
    callbackFinalizar(configuracao);
  }

  mostrarToast("Configuração salva com sucesso!");
}