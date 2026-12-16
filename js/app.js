const botonesFiltro = document.querySelectorAll(".btm-filtro")
const tarjetasFiltro = document.querySelectorAll(".tarjeta")

botonesFiltro.forEach(boton => {
    boton.addEventListener("click", ()  => {

        botonesFiltro.forEach(btm => {
            btm.classList.remove("activo")

        })

        const filtrobotonElegido = boton.dataset.categoria;

        boton.classList.add("activo")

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
