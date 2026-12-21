// *** REFERENCIAS AL DOM ***
const seccionLogin = document.querySelector('#seccion-login');
const panelAdmin = document.querySelector('#panel-admin');
const formLogin = document.querySelector('#form-login');
const btnCerrarSesion = document.querySelector('#btn-cerrar-sesion');
const formPastel = document.querySelector('#form-pastel');
const precio = document.querySelector('#pastel-precio').value.trim();

// Vista previa de la foto
const inputFoto = document.querySelector('#pastel-foto');
const contenedorVistaPrevia = document.querySelector('#contenedor-vista-previa');
const imgVistaPrevia = document.querySelector('#img-vista-previa');

// Lista de pasteles publicados
const contadorPasteles = document.querySelector('#contador-pasteles');
const listaPastelesAdmin = document.querySelector('#lista-pasteles-admin');

// *** CONTROL DE SESIÓN ***
async function verificarSesion() {
  const { data: { session } } = await clienteSupabase.auth.getSession();

  if (session) {
    seccionLogin.classList.add('oculto');
    panelAdmin.classList.remove('oculto');
    cargarPastelesAdmin();
  } else {
    seccionLogin.classList.remove('oculto');
    panelAdmin.classList.add('oculto');
  }
}

// Iniciar sesión
formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.querySelector('#login-email').value.trim();
  const password = document.querySelector('#login-password').value;

  const { error } = await clienteSupabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    alert('Correo o contraseña incorrectos.');
    console.error('Error al iniciar sesión:', error);
    return;
  }

  verificarSesion();
});

// Cerrar sesión
btnCerrarSesion.addEventListener('click', async () => {
  await clienteSupabase.auth.signOut();
  verificarSesion();
});

// *** VISTA PREVIA DE LA FOTO ***
inputFoto.addEventListener('change', () => {
  const archivo = inputFoto.files[0];

  if (archivo) {
    const urlTemporal = URL.createObjectURL(archivo);
    imgVistaPrevia.src = urlTemporal;
    contenedorVistaPrevia.classList.remove('oculto');
  } else {
    imgVistaPrevia.src = '';
    contenedorVistaPrevia.classList.add('oculto');
  }
});

// *** PUBLICAR NUEVO PASTEL ***
formPastel.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nombre = document.querySelector('#pastel-nombre').value.trim();
  const categoria = document.querySelector('#pastel-categoria').value;
  const descripcion = document.querySelector('#pastel-descripcion').value.trim();
  const precio = document.querySelector('#pastel-precio').value.trim();
  const archivo = inputFoto.files[0];

  if (!archivo) {
    alert('Por favor selecciona una foto del pastel.');
    return;
  }

  // Nombre único para evitar sobrescribir fotos
  const nombreArchivo = `${Date.now()}-${archivo.name.replace(/\s+/g, '-')}`;

  // Subir imagen al bucket fotos-pasteles
  const { error: errorSubida } = await clienteSupabase.storage
    .from('fotos-pasteles')
    .upload(nombreArchivo, archivo);

  if (errorSubida) {
    console.error('Error al subir la foto:', errorSubida);
    alert('No se pudo subir la foto. Revisa tus políticas de Storage en Supabase.');
    return;
  }

  // Obtener URL pública de la imagen
  const { data: datosPublicos } = clienteSupabase.storage
    .from('fotos-pasteles')
    .getPublicUrl(nombreArchivo);

  const imagen_url = datosPublicos.publicUrl;

  // Insertar registro en la tabla pasteles
  const { error: errorInsert } = await clienteSupabase
    .from('pasteles')
    .insert([{ nombre, descripcion, categoria, precio ,imagen_url }]);

  if (errorInsert) {
    console.error('Error al guardar el pastel:', errorInsert);
    alert('La foto subió, pero no se pudo guardar en la tabla pasteles.');
    return;
  }

  alert('¡Pastel publicado con éxito!');
  formPastel.reset();
  imgVistaPrevia.src = '';
  contenedorVistaPrevia.classList.add('oculto');

  // Recargar la lista de pasteles publicados
  cargarPastelesAdmin();
});

// *** CARGAR Y MOSTRAR LISTA DE PASTELES ***
async function cargarPastelesAdmin() {
  listaPastelesAdmin.innerHTML = '<p class="subtitulo">Cargando pasteles...</p>';

  const { data, error } = await clienteSupabase
    .from('pasteles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error al cargar la lista:', error);
    listaPastelesAdmin.innerHTML =
      '<p class="subtitulo">No se pudieron cargar los pasteles.</p>';
    return;
  }

  contadorPasteles.textContent = data.length;

  if (data.length === 0) {
    listaPastelesAdmin.innerHTML =
      '<p class="subtitulo">Todavía no hay pasteles publicados.</p>';
    return;
  }

  listaPastelesAdmin.innerHTML = '';

  data.forEach((pastel) => {
    const item = document.createElement('article');
    item.classList.add('item-pastel');

    item.innerHTML = `
      <img src="${pastel.imagen_url}" alt="${pastel.nombre}" class="item-miniatura" />
      <div class="item-info">
        <span class="item-badge">${pastel.categoria}</span>
        ${pastel.precio ? `<span class="item-precio">${pastel.precio}</span>` : ''}
        <h3 class="item-nombre">${pastel.nombre}</h3>
        <p class="item-descripcion">${pastel.descripcion}</p>
      </div>
      <button type="button" class="btn-eliminar">Eliminar</button>
    `;

    // Conectar botón Eliminar
    const btnEliminar = item.querySelector('.btn-eliminar');
    btnEliminar.addEventListener('click', () => eliminarPastel(pastel.nombre));

    listaPastelesAdmin.appendChild(item);
  });
}

// *** ELIMINAR PASTEL ***
async function eliminarPastel(nombre) {
  const confirmar = confirm(`¿Seguro que quieres eliminar "${nombre}" del catálogo?`);
  if (!confirmar) return;

  const { error } = await clienteSupabase
    .from('pasteles')
    .delete()
    .eq('nombre', nombre);

  if (error) {
    console.error('Error al eliminar el pastel:', error);
    alert('No se pudo eliminar el pastel. Revisa los permisos DELETE en Supabase.');
    return;
  }

  cargarPastelesAdmin();
}


verificarSesion();