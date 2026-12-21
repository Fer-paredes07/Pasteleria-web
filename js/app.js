const botonesFiltro = document.querySelectorAll(".btm-filtro")


botonesFiltro.forEach(boton => {
    boton.addEventListener("click", ()  => {

        botonesFiltro.forEach(btm => {
            btm.classList.remove("activo")

        })

        const filtrobotonElegido = boton.dataset.categoria;
        boton.classList.add("activo")

        const tarjetasFiltro = document.querySelectorAll(".tarjeta");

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

const contenedorGaleria = document.querySelector('#Catalogo-pasteles');

async function cargarPasteles() {
  const {data, error} = await clienteSupabase
  .from('pasteles')
  .select('*')
  .order('created_at', { ascending: false });

  if(error) {
    console.error('Error al cargar los pasteles:', error);
    return;
  }

  console.log('pasteles recibidos de Supabase:', data)


contenedorGaleria.innerHTML = '';

  // 3. Recorre cada pastel que llegó de la base de datos
  data.forEach((pastel) => {
    // Crea la etiqueta <article>
    const tarjeta = document.createElement('article');
    tarjeta.classList.add('tarjeta');
    tarjeta.dataset.categoria = pastel.categoria; // para que funcione tu filtro

    // Llena la tarjeta con los datos reales de Supabase
    tarjeta.innerHTML = `
      <img src="${pastel.imagen_url}" alt="${pastel.nombre}" class="imagen">
      <div class="contenido-tarjeta">
      <h2>${pastel.nombre}</h2>
      <p>${pastel.descripcion}</p>
      ${pastel.precio ? `<p class="precio-pastel">${pastel.precio}</p>` : ''}
      <span class="categoria">${pastel.categoria}</span>
      </div>
    `;

    // 4. Agrega la tarjeta terminada a la galería
    contenedorGaleria.appendChild(tarjeta);
  });

}
cargarPasteles();
