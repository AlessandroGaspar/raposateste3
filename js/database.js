import { database } from "./firebase.js";

import {
  ref,
  set,
  onValue
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

export function salvarMovimentacoes(uid, movimentacoes) {
  const caminho = ref(database, `usuarios/${uid}/movimentacoes`);
  return set(caminho, movimentacoes);
}

export function carregarMovimentacoes(uid, callback) {
  const caminho = ref(database, `usuarios/${uid}/movimentacoes`);

  onValue(caminho, (snapshot) => {
    const dados = snapshot.val();
    callback(dados || null);
  });
}

export function criarPerfilUsuario(uid, dados) {
  const caminho = ref(database, `usuarios/${uid}/perfil`);
  return set(caminho, dados);
}

export function salvarConfiguracaoVales(uid, configuracao) {
  const caminho = ref(database, `usuarios/${uid}/configuracoesVales`);
  return set(caminho, configuracao);
}

export function carregarConfiguracaoVales(uid, callback) {
  const caminho = ref(database, `usuarios/${uid}/configuracoesVales`);

  onValue(caminho, (snapshot) => {
    const dados = snapshot.val();
    callback(dados || null);
  });
}