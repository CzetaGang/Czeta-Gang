
/* ==========================================
   CZETA-GANG STORE
   ADMINISTRACIÓN
   FUNCIONAMIENTO CON SUPABASE
========================================== */


/* ==========================================
   BLOQUE 1: ELEMENTOS HTML
========================================== */

const loginForm = document.getElementById("login-form");
const productoForm = document.getElementById("producto-form");

const panel = document.getElementById("panel");
const inicioSesion = document.getElementById("inicio-sesion");

const mensaje = document.getElementById("mensaje");
const lista = document.getElementById("lista-productos");

const recuperarBoton = document.getElementById("recuperar-boton");
const cerrarSesionBoton = document.getElementById("cerrar-sesion");


/* ==========================================
   BLOQUE 2: CATEGORÍAS
========================================== */

const categoriasPermitidas = [
    "poleras",
    "polerones",
    "jeans"
];

function normalizarCategoria(categoria) {

    return String(categoria || "")
        .trim()
        .toLowerCase();

}


/* ==========================================
   BLOQUE 3: INICIAR SESIÓN
========================================== */

loginForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const boton = loginForm.querySelector('button[type="submit"]');

    mensaje.textContent = "Comprobando acceso...";

    boton.disabled = true;

    try {

        const { error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) {

            mensaje.textContent =
                "No se pudo iniciar sesión. Revisa tu correo y contraseña.";

            console.error(error.message);

            return;

        }

        mensaje.textContent = "";

        mostrarPanel();

    } catch (error) {

        mensaje.textContent =
            "Ocurrió un problema al conectar. Inténtalo nuevamente.";

        console.error(error);

    } finally {

        boton.disabled = false;

    }

});


/* ==========================================
   BLOQUE 4: RECUPERAR CONTRASEÑA
========================================== */

async function recuperarContrasena() {

    const email = document.getElementById("email").value.trim();

    if (!email) {

        alert("Primero escribe tu correo electrónico.");

        document.getElementById("email").focus();

        return;

    }

    if (!confirm("¿Quieres enviar un correo para recuperar la contraseña?")) {
        return;
    }

    recuperarBoton.disabled = true;
    recuperarBoton.textContent = "ENVIANDO...";

    try {

        const basePath = window.location.pathname.replace(
            /admin\.html$/,
            ""
        );

        const redirectUrl =
            `${window.location.origin}${basePath}recuperar.html`;

        const { error } = await supabaseClient.auth.resetPasswordForEmail(
            email,
            {
                redirectTo: redirectUrl
            }
        );

        if (error) {

            alert("No se pudo enviar el correo: " + error.message);

            return;

        }

        alert(
            "Se envió el correo de recuperación. Revisa también la carpeta de spam."
        );

    } catch (error) {

        alert("Ocurrió un problema al enviar el correo.");

        console.error(error);

    } finally {

        recuperarBoton.disabled = false;

        recuperarBoton.textContent = "¿Olvidaste tu contraseña?";

    }

}

recuperarBoton.addEventListener("click", recuperarContrasena);


/* ==========================================
   BLOQUE 5: MOSTRAR PANEL
========================================== */

function mostrarPanel() {

    inicioSesion.hidden = true;

    panel.hidden = false;

    cargarProductos();

}


/* ==========================================
   BLOQUE 6: COMPROBAR SESIÓN
========================================== */

async function revisarSesion() {

    try {

        const { data, error } = await supabaseClient.auth.getSession();

        if (error) {

            console.error("Error al comprobar sesión:", error.message);

            return;

        }

        if (data.session) {

            mostrarPanel();

        }

    } catch (error) {

        console.error("No se pudo comprobar la sesión:", error);

    }

}


/* ==========================================
   BLOQUE 7: CARGAR PRODUCTOS
========================================== */

async function cargarProductos() {

    lista.textContent = "Cargando productos...";

    try {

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

        if (!data || data.length === 0) {

            lista.textContent =
                "Todavía no tienes productos publicados.";

            return;

        }


        data.forEach(producto => {

            const tarjeta = document.createElement("article");

            tarjeta.className = "admin-product-card";


            const imagen = document.createElement("img");

            imagen.src = producto.imagen_url;

            imagen.alt = producto.nombre || "Fotografía del producto";

            imagen.loading = "lazy";


            const informacion = document.createElement("div");

            informacion.className = "admin-product-info";


            const nombre = document.createElement("h3");

            nombre.textContent = producto.nombre;


            const categoria = document.createElement("p");

            categoria.textContent =
                "Categoría: " + producto.categoria;


            const precio = document.createElement("p");

            precio.className = "admin-product-price";

            precio.textContent =
                Number(producto.precio).toLocaleString("es-CL", {
                    style: "currency",
                    currency: "CLP",
                    maximumFractionDigits: 0
                });


            const tallas = document.createElement("p");

            tallas.textContent =
                "Tallas: " + (producto.tallas || "Consultar");


            const eliminar = document.createElement("button");

            eliminar.type = "button";

            eliminar.className = "btn-delete-product";

            eliminar.textContent = "ELIMINAR PRODUCTO";

            eliminar.addEventListener("click", () => {

                eliminarProducto(producto.id, eliminar);

            });


            informacion.append(
                nombre,
                categoria,
                precio,
                tallas,
                eliminar
            );

            tarjeta.append(
                imagen,
                informacion
            );

            lista.appendChild(tarjeta);

        });

    } catch (error) {

        lista.textContent =
            "Ocurrió un problema al cargar los productos.";

        console.error(error);

    }

}


/* ==========================================
   BLOQUE 8: AGREGAR PRODUCTOS
========================================== */

productoForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const archivo = document.getElementById("imagen").files[0];

    const botonGuardar = productoForm.querySelector(
        'button[type="submit"]'
    );

    const nombre = document.getElementById("nombre").value.trim();

    const categoria = normalizarCategoria(
        document.getElementById("categoria").value
    );

    const precio = Number(
        document.getElementById("precio").value
    );

    const tallas = document.getElementById("tallas").value.trim();

    const descripcion = document.getElementById("descripcion").value.trim();


    // VALIDAR CAMPOS

    if (!nombre || !categoria || !precio || !tallas || !archivo) {

        alert("Completa todos los campos obligatorios.");

        return;

    }


    // VALIDAR CATEGORÍA

    if (!categoriasPermitidas.includes(categoria)) {

        alert("Selecciona una categoría válida.");

        return;

    }


    // VALIDAR PRECIO

    if (!Number.isFinite(precio) || precio <= 0) {

        alert("Ingresa un precio válido.");

        return;

    }


    // VALIDAR IMAGEN

    const tiposPermitidos = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!tiposPermitidos.includes(archivo.type)) {

        alert("Formato de imagen no permitido. Usa JPG, PNG o WEBP.");

        return;

    }

    if (archivo.size > 5 * 1024 * 1024) {

        alert("La fotografía debe pesar menos de 5 MB.");

        return;

    }


    botonGuardar.disabled = true;

    botonGuardar.textContent = "GUARDANDO PRODUCTO...";


    let nombreArchivo = null;

    try {

        // CREAR NOMBRE ÚNICO

        const identificador = crypto.randomUUID
            ? crypto.randomUUID()
            : Date.now().toString() + Math.random().toString(16).slice(2);

        const nombreSeguro = archivo.name.replace(
            /[^a-zA-Z0-9._-]/g,
            "_"
        );

        nombreArchivo = `${identificador}-${nombreSeguro}`;


        // SUBIR IMAGEN

        const { error: errorSubida } = await supabaseClient.storage
            .from("prendas")
            .upload(nombreArchivo, archivo);

        if (errorSubida) {

            alert("Error al subir la fotografía: " + errorSubida.message);

            return;

        }


        // OBTENER URL PÚBLICA

        const { data: imagenData } = supabaseClient.storage
            .from("prendas")
            .getPublicUrl(nombreArchivo);

        if (!imagenData || !imagenData.publicUrl) {

            await supabaseClient.storage
                .from("prendas")
                .remove([nombreArchivo]);

            nombreArchivo = null;

            alert("No se pudo obtener la dirección de la fotografía.");

            return;

        }


        // PREPARAR PRODUCTO

        const producto = {
            nombre: nombre,
            categoria: categoria,
            precio: precio,
            tallas: tallas,
            descripcion: descripcion,
            imagen_url: imagenData.publicUrl
        };


        // GUARDAR EN SUPABASE

        const { error } = await supabaseClient
            .from("productos")
            .insert([producto]);

        if (error) {

            await supabaseClient.storage
                .from("prendas")
                .remove([nombreArchivo]);

            nombreArchivo = null;

            alert("Error al guardar el producto: " + error.message);

            return;

        }


        // CONFIRMAR

        alert("¡Producto agregado correctamente!");

        productoForm.reset();

        await cargarProductos();

    } catch (error) {

        console.error("Error al agregar producto:", error);

        alert("Ocurrió un problema al guardar el producto.");

    } finally {

        botonGuardar.disabled = false;

        botonGuardar.textContent = "GUARDAR PRODUCTO";

    }

});


/* ==========================================
   BLOQUE 9: ELIMINAR PRODUCTOS
========================================== */

async function eliminarProducto(id, boton) {

    if (!confirm(
        "¿Estás seguro de que quieres eliminar este producto del catálogo?"
    )) {
        return;
    }

    boton.disabled = true;

    boton.textContent = "ELIMINANDO...";

    try {

        const { error } = await supabaseClient
            .from("productos")
            .delete()
            .eq("id", id);

        if (error) {

            alert("No se pudo eliminar el producto: " + error.message);

            boton.disabled = false;

            boton.textContent = "ELIMINAR PRODUCTO";

            return;

        }

        alert("Producto eliminado correctamente.");

        await cargarProductos();

    } catch (error) {

        console.error(error);

        alert("Ocurrió un problema al eliminar el producto.");

        boton.disabled = false;

        boton.textContent = "ELIMINAR PRODUCTO";

    }

}


/* ==========================================
   BLOQUE 10: CERRAR SESIÓN
========================================== */

cerrarSesionBoton.addEventListener("click", async () => {

    if (!confirm("¿Quieres cerrar tu sesión de administrador?")) {
        return;
    }

    try {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {

            alert("No se pudo cerrar sesión: " + error.message);

            return;

        }

        panel.hidden = true;

        inicioSesion.hidden = false;

        loginForm.reset();

        mensaje.textContent = "";

    } catch (error) {

        console.error(error);

        alert("Ocurrió un problema al cerrar sesión.");

    }

});


/* ==========================================
   BLOQUE 11: INICIAR COMPROBACIÓN
========================================== */

revisarSesion();
