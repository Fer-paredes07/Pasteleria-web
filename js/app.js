const botonesFiltro = document.querySelectorAll(".btm-filtro")
const tarjetasFiltro = document.querySelectorAll(".tarjeta")

botonesFiltro.forEach(boton => {
    boton.addEventListener("click", ()  => {

        const filtrobotonElegido = boton.dataset.categoria;

        tarjetasFiltro.forEach(tarjeta => {
            const filtrotarjetaelegido = tarjeta.dataset.categoria;

            if(filtrobotonElegido === "todos" || filtrobotonElegido === filtrotarjetaelegido){
                tarjeta.classList.remove("oculto");
            } else {
                tarjeta.classList.add("oculto");
            }
    })
    })
})
