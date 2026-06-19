export function abrirMenu() {

    document
        .getElementById("menuLateral")
        .classList.add("ativo");

    document
        .getElementById("fundoMenu")
        .classList.add("ativo");

    document
        .getElementById("btnMenu")
        .innerText = "×";

}

export function fecharMenu() {

    document
        .getElementById("menuLateral")
        .classList.remove("ativo");

    document
        .getElementById("fundoMenu")
        .classList.remove("ativo");

    document
        .getElementById("btnMenu")
        .innerText = "☰";

}

export function alternarMenu() {

    const menu = document.getElementById("menuLateral");

    if(menu.classList.contains("ativo")){

        fecharMenu();

    }else{

        abrirMenu();

    }

}