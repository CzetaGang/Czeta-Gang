
/* ==========================================
   CZETA-GANG STORE
   ADMINISTRACIÓN
   FUNCIONAMIENTO CON SUPABASE
========================================== */


/* ------------------------------------------
   BLOQUE 1: IDENTIFICAR LOS ELEMENTOS HTML

   Aquí JavaScript reconoce los formularios,
   botones y espacios de tu archivo admin.html.
------------------------------------------ */

const loginForm = document.getElementById("login-form");
const productoForm = document.getElementById("producto-form");

const panel = document.getElementById("panel");
const inicioSesion = document.getElementById("inicio-sesion");

const mensaje = document.getElementById("mensaje");
const lista = document.getElementById("lista-productos");

const recuperarBoton = document.getElementById("recuperar-boton");
const cerrarSesionBoton = document.getElementById("cerrar-sesion");


/* ------------------------------------------
   BLOQUE 2: CATEGORÍAS PERMITIDAS

   Aquí se establecen las únicas categorías
   que se pueden utilizar para agregar prendas.

   Si después quieres agregar otra categoría,
   también tendrás que crear su página y
   actualizar el catálogo.
------------------------------------------ */

const categoriasPermitidas = [
    "poleras",
    "polerones",
    "jeans"
];


/* ------------------------------------------
   BLOQUE 3: INICIAR SESIÓN

   Comprueba el correo y la contraseña
   utilizando la autenticación de Supabase.
------------------------------------------ */

loginForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    mensaje.textContent = "Comprobando acceso...";

    const boton = loginForm.querySelector('button[type="submit"]');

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


/* ------------------------------------------
   BLOQUE 4: RECUPERAR CONTRASEÑA

   Envía un correo para recuperar el acceso.

   También detecta automáticamente la dirección
   de tu sitio cuando lo publiques en GitHub Pages.
------------------------------------------ */

async function recuperarContrasena() {

    const email = document.getElementById("email").value.trim();

    if (!email) {

        alert("Primero escribe tu correo electrónico.");

        document.getElementById("email").focus();

        return;
    }

    const confirmar = confirm(
        "¿Quieres enviar un correo para recuperar la contraseña?"
    );

    if (!confirmar) return;

    recuperarBoton.disabled = true;

    recuperarBoton.textContent = "ENVIANDO...";

    try {

        /*
          Detecta la carpeta del proyecto.

          Ejemplo local:
          http://127.0.0.1:5500/recuperar.html

          Ejemplo GitHub Pages:
          https://usuario.github.io/proyecto/recuperar.html
        */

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


/* ------------------------------------------
   BLOQUE 5: MOSTRAR EL PANEL

   Oculta la pantalla de inicio de sesión
   y muestra el administrador.
------------------------------------------ */

function mostrarPanel() {

    inicioSesion.hidden = true;

    panel.hidden = false;

    cargarProductos();

}


/* ------------------------------------------
   BLOQUE 6: COMPROBAR SESIÓN

   Comprueba si ya habías iniciado sesión.

   Así no necesitas ingresar nuevamente
   cada vez que recargas la página.
------------------------------------------ */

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


/* ------------------------------------------
   BLOQUE 7: CARGAR PRODUCTOS

   Obtiene las prendas guardadas en la tabla
   productos de Supabase y las muestra
   dentro del administrador.
------------------------------------------ */

async function cargarProductos() {

    lista.textContent = "Cargando productos...";

    try {

        const { data, error } = await supabaseClient
            .from("productos")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {

            lista.textContent = "No se pudieron cargar los productos.";

            console.error("Error al cargar productos:", error.message);

            return;
        }

        lista.innerHTML = "";

        if (!data || data.length === 0) {

            lista.textContent =
                "Todavía no tienes productos publicados.";

            return;
        }


        // RECORRER TODOS LOS PRODUCTOS

        data.forEach((producto) => {

            const tarjeta = document.createElement("article");

            tarjeta.className = "admin-product-card";


            // IMAGEN DEL PRODUCTO

            const imagen = document.createElement("img");

            imagen.src = producto.imagen_url;

            imagen.alt = producto.nombre || "Fotografía del producto";

            imagen.loading = "lazy";


            // INFORMACIÓN DEL PRODUCTO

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
                "$" + Number(producto.precio).toLocaleString("es-CL");


            const tallas = document.createElement("p");

            tallas.textContent =
                "Tallas: " + producto.tallas;


            // BOTÓN PARA ELIMINAR

            const eliminar = document.createElement("button");

            eliminar.type = "button";

            eliminar.className = "btn-delete-product";

            eliminar.textContent = "ELIMINAR PRODUCTO";

            eliminar.addEventListener("click", () => {

                eliminarProducto(producto.id, eliminar);

            });


            // COLOCAR LOS ELEMENTOS EN LA TARJETA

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


/* ------------------------------------------
   BLOQUE 8: AGREGAR PRODUCTOS

   Este bloque:
   1. Obtiene los datos del formulario.
   2. Comprueba que estén completos.
   3. Comprueba el formato y tamaño de imagen.
   4. Sube la imagen al almacenamiento prendas.
   5. Guarda los datos en la tabla productos.
------------------------------------------ */

productoForm.addEventListener("submit", async (e) => {

    e.preventDefault();


    // OBTENER LOS DATOS DEL FORMULARIO

    const archivo = document.getElementById("imagen").files[0];

    const botonGuardar = productoForm.querySelector(
        'button[type="submit"]'
    );

    const nombre = document.getElementById("nombre").value.trim();

    const categoria = document.getElementById("categoria").value;

    const precio = Number(
        document.getElementById("precio").value
    );

    const tallas = document.getElementById("tallas").value.trim();

    const descripcion = document.getElementById("descripcion").value.trim();


    // COMPROBAR LOS CAMPOS OBLIGATORIOS

    if (!nombre || !categoria || !precio || !tallas || !archivo) {

        alert("Completa todos los campos obligatorios.");

        return;
    }


    // COMPROBAR LA CATEGORÍA

    if (!categoriasPermitidas.includes(categoria)) {

        alert("Selecciona una categoría válida.");

        return;
    }


    // COMPROBAR EL PRECIO

    if (!Number.isFinite(precio) || precio <= 0) {

        alert("Ingresa un precio válido.");

        return;
    }


    // COMPROBAR EL FORMATO DE LA IMAGEN

    const tiposPermitidos = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!tiposPermitidos.includes(archivo.type)) {

        alert("Formato de imagen no permitido. Usa JPG, PNG o WEBP.");

        return;
    }


    // COMPROBAR EL TAMAÑO DE LA IMAGEN

    if (archivo.size > 5 * 1024 * 1024) {

        alert("La fotografía debe pesar menos de 5 MB.");

        return;
    }


    botonGuardar.disabled = true;

    botonGuardar.textContent = "GUARDANDO PRODUCTO...";


    let nombreArchivo = null;

    try {


        // CREAR UN NOMBRE ÚNICO PARA LA IMAGEN

        const identificador = crypto.randomUUID
            ? crypto.randomUUID()
            : Date.now().toString() + Math.random().toString(16).slice(2);

        const nombreSeguro = archivo.name.replace(
            /[^a-zA-Z0-9._-]/g,
            "_"
        );

        nombreArchivo = `${identificador}-${nombreSeguro}`;


        // SUBIR LA IMAGEN A SUPABASE STORAGE

        const { error: errorSubida } = await supabaseClient.storage
            .from("prendas")
            .upload(nombreArchivo, archivo);

        if (errorSubida) {

            alert(
                "Error al subir la fotografía: " + errorSubida.message
            );

            return;
        }


        // OBTENER LA DIRECCIÓN PÚBLICA DE LA IMAGEN

        const { data: imagenData } = supabaseClient.storage
            .from("prendas")
            .getPublicUrl(nombreArchivo);

        if (!imagenData || !imagenData.publicUrl) {

            alert("No se pudo obtener la dirección de la fotografía.");

            await supabaseClient.storage
                .from("prendas")
                .remove([nombreArchivo]);

            nombreArchivo = null;

            return;
        }


        // PREPARAR LOS DATOS DEL PRODUCTO

        const producto = {
            nombre: nombre,
            categoria: categoria,
            precio: precio,
            tallas: tallas,
            descripcion: descripcion,
            imagen_url: imagenData.publicUrl
        };


        // GUARDAR EL PRODUCTO EN LA TABLA PRODUCTOS

        const { error } = await supabaseClient
            .from("productos")
            .insert(producto);

        if (error) {

            // Si falla el registro, intenta borrar la imagen subida.

            await supabaseClient.storage
                .from("prendas")
                .remove([nombreArchivo]);

            nombreArchivo = null;

            alert("Error al guardar el producto: " + error.message);

            return;
        }


        // CONFIRMAR QUE SE GUARDÓ CORRECTAMENTE

        alert("¡Producto agregado correctamente!");

        productoForm.reset();

        await cargarProductos();

    } catch (error) {

        alert("Ocurrió un problema al guardar el producto.");

        console.error(error);

    } finally {

        botonGuardar.disabled = false;

        botonGuardar.textContent = "GUARDAR PRODUCTO";

    }

});


/* ------------------------------------------
   BLOQUE 9: ELIMINAR PRODUCTOS

   Elimina el registro seleccionado de la
   tabla productos de Supabase.
------------------------------------------ */

async function eliminarProducto(id, boton) {

    const confirmar = confirm(
        "¿Estás seguro de que quieres eliminar este producto del catálogo?"
    );

    if (!confirmar) return;


    if (boton) {

        boton.disabled = true;

        boton.textContent = "ELIMINANDO...";

    }


    try {

        const { error } = await supabaseClient
            .from("productos")
            .delete()
            .eq("id", id);

        if (error) {

            alert("No se pudo eliminar el producto: " + error.message);

            if (boton) {

                boton.disabled = false;

                boton.textContent = "ELIMINAR PRODUCTO";

            }

            return;
        }

        alert("Producto eliminado correctamente.");

        await cargarProductos();

    } catch (error) {

        alert("Ocurrió un problema al eliminar el producto.");

        console.error(error);

        if (boton) {

            boton.disabled = false;

            boton.textContent = "ELIMINAR PRODUCTO";

        }

    }

}


/* ------------------------------------------
   BLOQUE 10: CERRAR SESIÓN

   Cierra la cuenta de Supabase y vuelve
   a mostrar el formulario de inicio.
------------------------------------------ */

cerrarSesionBoton.addEventListener("click", async () => {

    const confirmar = confirm(
        "¿Quieres cerrar tu sesión de administrador?"
    );

    if (!confirmar) return;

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

        alert("Ocurrió un problema al cerrar sesión.");

        console.error(error);

    }

});


/* ------------------------------------------
   BLOQUE 11: INICIAR COMPROBACIÓN

   Ejecuta la comprobación de sesión cuando
   se abre el administrador.
------------------------------------------ */

revisarSesion();
