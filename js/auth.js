import { auth } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export function recuperarSenhaFirebase(email) {
  return sendPasswordResetEmail(auth, email);
}

export async function cadastrar(nome, email, senha) {
  const credencial = await createUserWithEmailAndPassword(auth, email, senha);

  await updateProfile(credencial.user, {
    displayName: nome
  });

  return credencial.user;
}

export function entrar(email, senha) {
  return signInWithEmailAndPassword(auth, email, senha);
}

export function sair() {
  return signOut(auth);
}

export function verificarLogin(callback) {
  onAuthStateChanged(auth, callback);
}