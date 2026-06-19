import { mostrarToast } from "./toast.js";

let tipoConfig = "quinzenal";

export function abrirConfiguracoesVales(configVales, saldoAtual) {
  document.getElementById("telaConfigVales").classList.remove("escondido");

  document.getElementById("editSaldoAtual").value = saldoAtual || 0;
  document.getElementById("editValorPagamento").value = configVales.valorPagamento || "";

  selecionarTipoConfigVales(configVales.tipoPagamento || "quinzenal");

  if (configVales.tipoPagamento === "mensal") {
    document.getElementById("editDiaMensal").value = configVales.diasPagamento[0] || "";
  } else {
    document.getElementById("editDia1").value = configVales.diasPagamento[0] || "";
    document.getElementById("editDia2").value = configVales.diasPagamento[1] || "";
  }
}

export function fecharConfiguracoesVales() {
  document.getElementById("telaConfigVales").classList.add("escondido");
}

export function selecionarTipoConfigVales(tipo) {
  tipoConfig = tipo;

  document.getElementById("editBtnQuinzenal").classList.remove("ativo");
  document.getElementById("editBtnMensal").classList.remove("ativo");

  if (tipo === "quinzenal") {
    document.getElementById("editBtnQuinzenal").classList.add("ativo");
    document.getElementById("editAreaQuinzenal").classList.remove("escondido");
    document.getElementById("editAreaMensal").classList.add("escondido");
  } else {
    document.getElementById("editBtnMensal").classList.add("ativo");
    document.getElementById("editAreaMensal").classList.remove("escondido");
    document.getElementById("editAreaQuinzenal").classList.add("escondido");
  }
}

export function pegarDadosConfiguracoesVales() {
  const saldoAtual = Number(document.getElementById("editSaldoAtual").value);
  const valorPagamento = Number(document.getElementById("editValorPagamento").value);

  if (saldoAtual < 0 || valorPagamento <= 0) {
    mostrarToast("Preencha os valores corretamente.", "alerta");
    return null;
  }

  let diasPagamento = [];

  if (tipoConfig === "quinzenal") {
    const dia1 = Number(document.getElementById("editDia1").value);
    const dia2 = Number(document.getElementById("editDia2").value);

    if (dia1 <= 0 || dia2 <= 0 || dia1 > 31 || dia2 > 31) {
      mostrarToast("Informe dias válidos.", "alerta");
      return null;
    }

    diasPagamento = [dia1, dia2];
  } else {
    const dia = Number(document.getElementById("editDiaMensal").value);

    if (dia <= 0 || dia > 31) {
      mostrarToast("Informe um dia válido.", "alerta");
      return null;
    }

    diasPagamento = [dia];
  }

  return {
    saldoAtual,
    configuracao: {
      valorPagamento,
      tipoPagamento: tipoConfig,
      diasPagamento,
      atualizadoEm: new Date().toISOString()
    }
  };
}