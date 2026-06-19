import { moeda, dataBR, hojeISO, criarData, formatarISO } from "./utils.js";

const CONFIG_PADRAO = {
  totalInicial: 0,
  valorPagamento: 0,
  tipoPagamento: "quinzenal",
  diasPagamento: [15, 30]
};

export function criarMovimentacaoInicial(valor = 0) {
  return [{
    tipo: "entrada",
    valor,
    data: hojeISO(),
    descricao: "Valor inicial dos vales"
  }];
}

function getConfig(config) {
  return config || CONFIG_PADRAO;
}

export function proximaDataPagamento(dataBaseISO, config) {
  const cfg = getConfig(config);
  const data = criarData(dataBaseISO);
  const ano = data.getFullYear();
  const mes = data.getMonth();
  const diaAtual = data.getDate();

  const dias = [...cfg.diasPagamento].sort((a, b) => a - b);

  for (let dia of dias) {
    if (diaAtual < dia) {
      return new Date(ano, mes, dia);
    }
  }

  return new Date(ano, mes + 1, dias[0]);
}

function calcularSaldoManual(movimentacoes) {
  return movimentacoes.reduce((total, item) => {
    if (item.tipo === "entrada") return total + Number(item.valor);
    if (item.tipo === "saida") return total - Number(item.valor);
    return total;
  }, 0);
}

function gerarDescontosAutomaticosAteHoje(movimentacoes, config) {
  const cfg = getConfig(config);
  const descontos = [];
  let saldo = calcularSaldoManual(movimentacoes);

  let data = proximaDataPagamento(hojeISO(), cfg);
  const hoje = criarData(hojeISO());

  while (data <= hoje && saldo > 0) {
    const valorDesconto = Math.min(cfg.valorPagamento, saldo);

    descontos.push({
      tipo: "auto",
      valor: valorDesconto,
      data: formatarISO(data),
      descricao: "Desconto automático do pagamento"
    });

    saldo -= valorDesconto;
    data = proximaDataPagamento(formatarISO(data), cfg);
  }

  return descontos;
}

export function calcularSaldoAtual(movimentacoes, config) {
  const descontosAuto = gerarDescontosAutomaticosAteHoje(movimentacoes, config);
  const totalAuto = descontosAuto.reduce((soma, item) => soma + item.valor, 0);

  return Math.max(calcularSaldoManual(movimentacoes) - totalAuto, 0);
}

function calcularNormalizacao(movimentacoes, config) {
  const cfg = getConfig(config);
  let saldo = calcularSaldoAtual(movimentacoes, cfg);
  let data = proximaDataPagamento(hojeISO(), cfg);

  if (saldo <= 0) {
    return {
      dataFinal: hojeISO(),
      sobra: cfg.valorPagamento
    };
  }

  let sobra = 0;

  while (saldo > 0) {
    const desconto = Math.min(cfg.valorPagamento, saldo);
    sobra = cfg.valorPagamento - desconto;
    saldo -= desconto;

    if (saldo <= 0) break;

    data = proximaDataPagamento(formatarISO(data), cfg);
  }

  return {
    dataFinal: formatarISO(data),
    sobra
  };
}

function calcularTempoRestante(dataFinalISO) {
  const hoje = criarData(hojeISO());
  const final = criarData(dataFinalISO);
  const diferenca = final - hoje;

  if (diferenca <= 0) return "Vales normalizados";

  const dias = Math.ceil(diferenca / (1000 * 60 * 60 * 24));
  const meses = Math.floor(dias / 30);
  const diasRestantes = dias % 30;

  if (meses === 0) return `${diasRestantes} dias`;

  return `${meses} meses e ${diasRestantes} dias`;
}

export function atualizarTela(movimentacoes, config) {
  const cfg = getConfig(config);

  const saldoAtual = calcularSaldoAtual(movimentacoes, cfg);
  const normalizacao = calcularNormalizacao(movimentacoes, cfg);
  const proxima = proximaDataPagamento(hojeISO(), cfg);
  const descontosAuto = gerarDescontosAutomaticosAteHoje(movimentacoes, cfg);

  document.getElementById("saldoAtual").innerText = moeda(saldoAtual);
  document.getElementById("dataNormalizacao").innerText = dataBR(normalizacao.dataFinal);
  document.getElementById("tempoRestante").innerText = calcularTempoRestante(normalizacao.dataFinal);
  document.getElementById("proximaQuinzena").innerText = dataBR(formatarISO(proxima));
  document.getElementById("sobraFinal").innerText = moeda(normalizacao.sobra);

  const status = document.getElementById("statusQuinzena");

  if (saldoAtual <= 0) {
    status.innerText = "Os vales já estão normalizados.";
    status.style.color = "#22c55e";
  } else if (saldoAtual < cfg.valorPagamento) {
    const sobra = cfg.valorPagamento - saldoAtual;
    status.innerText = `No próximo pagamento, os vales serão quitados e ainda sobrará ${moeda(sobra)}.`;
    status.style.color = "#22c55e";
  } else {
    status.innerText = `No próximo pagamento será descontado ${moeda(cfg.valorPagamento)} dos vales.`;
    status.style.color = "#facc15";
  }

  mostrarHistorico(movimentacoes, descontosAuto);
}

function mostrarHistorico(movimentacoes, descontosAuto) {
  const historico = document.getElementById("historico");
  if (!historico) return;

  historico.innerHTML = "";

  const listaCompleta = [...movimentacoes, ...descontosAuto];
  listaCompleta.sort((a, b) => criarData(b.data) - criarData(a.data));

  listaCompleta.forEach(item => {
    const li = document.createElement("li");

    if (item.tipo === "entrada") {
      li.classList.add("entrada");
      li.innerText = `+ ${moeda(item.valor)} | ${item.descricao} | ${dataBR(item.data)}`;
    }

    if (item.tipo === "saida") {
      li.classList.add("saida");
      li.innerText = `- ${moeda(item.valor)} | ${item.descricao} | ${dataBR(item.data)}`;
    }

    if (item.tipo === "auto") {
      li.classList.add("auto");
      li.innerText = `- ${moeda(item.valor)} | ${item.descricao} | ${dataBR(item.data)}`;
    }

    historico.appendChild(li);
  });
}