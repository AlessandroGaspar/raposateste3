import { hojeISO } from "./utils.js";
import { mostrarToast } from "./toast.js";
import { calcularSaldoAtual } from "./dashboard.js";

let tipoModal = "";

export function abrirModalAdicionar() {
  tipoModal = "adicionar";

  document.getElementById("modalIcone").innerText = "+";

  document.getElementById("modalFundo").classList.remove("modal-descontar");
  document.getElementById("modalFundo").classList.add("modal-adicionar");

  document.getElementById("modalTitulo").innerText = "Adicionar Vale";
  document.getElementById("modalDescricao").innerText = "Adicione um novo vale ao seu saldo.";
  document.getElementById("modalBotao").innerText = "Adicionar Vale";

  document.getElementById("modalValor").value = "";
  document.getElementById("modalData").value = hojeISO();

  document.getElementById("modalFundo").classList.add("ativo");

  setTimeout(() => {
    document.getElementById("modalValor").focus();
  }, 300);
}

export function abrirModalDescontar() {
  tipoModal = "descontar";

  document.getElementById("modalIcone").innerText = "−";

  document.getElementById("modalFundo").classList.remove("modal-adicionar");
  document.getElementById("modalFundo").classList.add("modal-descontar");

  document.getElementById("modalTitulo").innerText = "Descontar Vale";
  document.getElementById("modalDescricao").innerText = "Abata um valor dos seus vales.";
  document.getElementById("modalBotao").innerText = "Descontar Vale";

  document.getElementById("modalValor").value = "";
  document.getElementById("modalData").value = hojeISO();

  document.getElementById("modalFundo").classList.add("ativo");

  setTimeout(() => {
    document.getElementById("modalValor").focus();
  }, 300);
}

export function fecharModal() {
  document.getElementById("modalFundo").classList.remove("ativo");
}

export function salvarModal(movimentacoes, salvar, atualizarTela, configVales) {
  const valor = Number(document.getElementById("modalValor").value);
  const data = document.getElementById("modalData").value;

  if (valor <= 0 || data === "") {
    mostrarToast("Preencha o valor e a data.", "alerta");
    return;
  }

  if (tipoModal === "adicionar") {
    movimentacoes.push({
      tipo: "entrada",
      valor,
      data,
      descricao: "Vale adicionado"
    });
  }

  if (tipoModal === "descontar") {
    const saldoAtual = calcularSaldoAtual(movimentacoes, configVales);

    if (valor > saldoAtual) {
      mostrarToast("O desconto não pode ser maior que o total atual.", "erro");
      return;
    }

    movimentacoes.push({
      tipo: "saida",
      valor,
      data,
      descricao: "Abatimento manual dos vales"
    });
  }

  salvar();
  atualizarTela(movimentacoes, configVales);

  document.getElementById("modalValor").value = "";
  document.getElementById("modalData").value = "";

  fecharModal();

  mostrarToast("Movimentação salva com sucesso!");
}