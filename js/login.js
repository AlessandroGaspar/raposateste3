import {
  cadastrar,
  entrar,
  sair,
  verificarLogin,
  recuperarSenhaFirebase
} from "./auth.js";

import { criarPerfilUsuario, salvarMovimentacoes } from "./database.js";
import { mostrarToast } from "./toast.js";

export async function recuperarSenha() {
  const email = document.getElementById("emailLogin").value.trim();

  if (email === "") {
    mostrarToast("Digite seu email primeiro.", "alerta");
    return;
  }

  try {
    await recuperarSenhaFirebase(email);
    mostrarToast("Enviamos um link para seu email!");
  } catch (erro) {
    mostrarToast("Não foi possível enviar o email.", "erro");
  }
}

export async function fazerLogin() {
  const email = document.getElementById("emailLogin").value.trim();
  const senha = document.getElementById("senhaLogin").value;

  if (email === "" || senha === "") {
    mostrarToast("Preencha email e senha.", "alerta");
    return;
  }

  try {
    await entrar(email, senha);
    mostrarToast("Login realizado com sucesso!");
  } catch (erro) {
    mostrarToast("Email ou senha incorretos.", "erro");
  }
}

export async function criarConta(movimentacoes) {
  const nome = document.getElementById("nomeCadastro").value.trim();
  const email = document.getElementById("emailCadastro").value.trim();
  const senha = document.getElementById("senhaCadastro").value;

  if (nome === "" || email === "" || senha === "") {
    mostrarToast("Preencha todos os campos.", "alerta");
    return;
  }

  try {
    const usuario = await cadastrar(nome, email, senha);

    await criarPerfilUsuario(usuario.uid, {
      nome,
      email,
      criadoEm: new Date().toISOString(),
      configuracoes: {
        tema: "escuro",
        idioma: "pt-BR"
      }
    });

    await salvarMovimentacoes(usuario.uid, movimentacoes);

    mostrarToast("Conta criada com sucesso!");
  } catch (erro) {
    mostrarToast("Erro ao criar conta.", "erro");
  }
}

export function deslogar() {
  sair();
}

export function observarLogin(callback) {
  verificarLogin(callback);
}

export function mostrarLogin() {
  document.getElementById("areaLogin").classList.remove("escondido");
  document.getElementById("areaCadastro").classList.add("escondido");

  document.getElementById("btnAbaLogin").classList.add("active");
  document.getElementById("btnAbaCadastro").classList.remove("active");
}

export function mostrarCadastro() {
  document.getElementById("areaLogin").classList.add("escondido");
  document.getElementById("areaCadastro").classList.remove("escondido");

  document.getElementById("btnAbaLogin").classList.remove("active");
  document.getElementById("btnAbaCadastro").classList.add("active");
}