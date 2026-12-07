
const loginForm = document.getElementById("login-form");
const productoForm = document.getElementById("producto-form");

const panel = document.getElementById("panel");
const inicioSesion = document.getElementById("inicio-sesion");

const mensaje = document.getElementById("mensaje");
const lista = document.getElementById("lista-productos");

// INICIAR SESIÓN

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    mensaje.textContent = "Comprobando acceso...";

    const { error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        mensaje.textContent = "Error al iniciar sesión: " + error.message;
        return;
    }

    mensaje.textContent = "";
    mostrarPanel();
});

// RECUPERAR CONTRASEÑA

async function recuperarContrasena() {

    const email = document.getElementById("email").value.trim();

    if (!email) {
        alert("Primero escribe tu correo electrónico.");
        return;
    }

    const { error } = await supabaseClient.auth.resetPasswordForEmail(
        email,
        {
            redirectTo: `${window.location.origin}/recuperar.html`
        }
    );

    if (error) {
        alert("Error: " + error.message);
        return;
    }

    alert("Se envió un correo para recuperar tu contraseña.");
}

document.getElementById("recuperar-boton")
    .addEventListener("click", recuperarContrasena);

// MOSTRAR PANEL

function mostrarPanel() {
    inicioSesion.hidden = true;
    panel.hidden = false;

    cargarProductos();
}

// COMPROBAR SESIÓN

async function revisarSesion() {

    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error(error.message);
        return;
    }

    if (data.session) {
        mostrarPanel();
    }
}

// CARGAR PRODUCTOS

async function cargarProductos() {

    lista.textContent = "Cargando productos...";

    const { data, error } = await supabaseClient
        .from("productos")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        lista.textContent = "No se pudieron cargar los productos.";
        console.error(error.message);
        return;
    }

    lista.innerHTML = "";

    data.forEach((producto) => {

        const tarjeta = document.createElement("article");

        const nombre = document.createElement("h3");
        nombre.textContent = producto.nombre;

        const categoria = document.createElement("p");
        categoria.textContent = "Categoría: " + producto.categoria;

        const precio = document.createElement("p");
        precio.textContent =
            "$" + Number(producto.precio).toLocaleString("es-CL");

        const tallas = document.createElement("p");
        tallas.textContent = "Tallas: " + producto.tallas;

        const imagen = document.createElement("img");
        imagen.src = producto.imagen_url;
        imagen.alt = producto.nombre;
        imagen.style.width = "150px";

        const eliminar = document.createElement("button");
        eliminar.textContent = "Eliminar";

        eliminar.addEventListener("click", () => {
            eliminarProducto(producto.id);
        });

        tarjeta.append(
            nombre,
            categoria,
            precio,
            tallas,
            imagen,
            eliminar
        );

        lista.appendChild(tarjeta);
    });

    if (data.length === 0) {
        lista.textContent = "Todavía no tienes productos publicados.";
    }
}

// AGREGAR PRODUCTOS

productoForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const archivo = document.getElementById("imagen").files[0];

    if (!archivo) {
        alert("Selecciona una fotografía.");
        return;
    }

    const tiposPermitidos = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!tiposPermitidos.includes(archivo.type)) {
        alert("Formato de imagen no permitido.");
        return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
        alert("La fotografía debe pesar menos de 5 MB.");
        return;
    }

    const nombreArchivo =
        crypto.randomUUID() + "-" +
        archivo.name.replace(/[^a-zA-Z0-9._-]/g, "_");

    const { error: errorSubida } = await supabaseClient.storage
        .from("prendas")
        .upload(nombreArchivo, archivo);

    if (errorSubida) {
        alert("Error al subir fotografía: " + errorSubida.message);
        return;
    }

    const { data: imagenData } = supabaseClient.storage
        .from("prendas")
        .getPublicUrl(nombreArchivo);

    const producto = {
        nombre: document.getElementById("nombre").value.trim(),
        categoria: document.getElementById("categoria").value,
        precio: Number(document.getElementById("precio").value),
        tallas: document.getElementById("tallas").value.trim(),
        descripcion: document.getElementById("descripcion").value.trim(),
        imagen_url: imagenData.publicUrl
    };

    const { error } = await supabaseClient
        .from("productos")
        .insert(producto);

    if (error) {
        alert("Error al guardar producto: " + error.message);
        return;
    }

    alert("¡Producto agregado correctamente!");

    productoForm.reset();

    cargarProductos();
});

// ELIMINAR PRODUCTOS

async function eliminarProducto(id) {

    const confirmar = confirm("¿Quieres eliminar este producto?");

    if (!confirmar) return;

    const { error } = await supabaseClient
        .from("productos")
        .delete()
        .eq("id", id);

    if (error) {
        alert("No se pudo eliminar: " + error.message);
        return;
    }

    alert("Producto eliminado.");

    cargarProductos();
}

// CERRAR SESIÓN

document.getElementById("cerrar-sesion")
    .addEventListener("click", async () => {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert("No se pudo cerrar sesión.");
            return;
        }

        panel.hidden = true;
        inicioSesion.hidden = false;
        loginForm.reset();
    });

// INICIAR COMPROBACIÓN

revisarSesion();