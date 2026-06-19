export function mostrarToast(mensagem, tipo = "sucesso") {

    const toast = document.getElementById("toast");

    if (!toast) return;

    let icone = "✔";

    if (tipo === "erro") icone = "✖";
    if (tipo === "alerta") icone = "⚠";

    toast.innerHTML = `${icone} ${mensagem}`;

    toast.classList.remove("erro", "alerta", "ativo");

    if (tipo === "erro") {
        toast.classList.add("erro");
    }

    if (tipo === "alerta") {
        toast.classList.add("alerta");
    }

    setTimeout(() => {
        toast.classList.add("ativo");
    }, 10);

    setTimeout(() => {
        toast.classList.remove("ativo");
    }, 3000);
}