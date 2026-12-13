
/* ==========================================
   CZETA-GANG STORE
   CATÁLOGO DE PRODUCTOS
========================================== */

const numeroWhatsApp = "56941742413";

const contenedor = document.getElementById("productos");
const categoriaActual = document.body.dataset.categoria;

// NORMALIZAR CATEGORÍAS

function normalizarCategoria(categoria) {
    return String(categoria || "").trim().toLowerCase();
}

// CARGAR PRODUCTOS

async function cargarProductosTienda() {

    if (!contenedor) return;

    if (!categoriaActual) {
        console.error("No se encontró la categoría de esta página.");
        contenedor.textContent = "No se pudo identificar la categoría.";
        return;
    }

    contenedor.textContent = "Cargando productos...";

    try {

        const { data, error } = await supabaseClient
            .from("productos")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Error al cargar productos:", error);
            contenedor.textContent = "No se pudieron cargar los productos.";
            return;
        }

        contenedor.innerHTML = "";

        const categoriaBuscada = normalizarCategoria(categoriaActual);

        const productosFiltrados = (data || []).filter(producto =>
            normalizarCategoria(producto.categoria) === categoriaBuscada
        );

        // MOSTRAR PRODUCTOS

        productosFiltrados.forEach(producto => {

            const tarjeta = document.createElement("article");
            tarjeta.className = "producto";

            const imagen = document.createElement("img");
            imagen.src = producto.imagen_url;
            imagen.alt = producto.nombre || "Producto CZETA-GANG";
            imagen.loading = "lazy";

            const nombre = document.createElement("h3");
            nombre.textContent = producto.nombre;

            const precio = document.createElement("p");
            precio.className = "precio";

            precio.textContent = Number(producto.precio).toLocaleString("es-CL", {
                style: "currency",
                currency: "CLP",
                maximumFractionDigits: 0
            });

            const tallas = document.createElement("p");
            tallas.textContent = "Tallas: " + (producto.tallas || "Consultar");

            const boton = document.createElement("a");
            boton.className = "boton-whatsapp";
            boton.textContent = "CONSULTAR POR WHATSAPP";

            const mensaje = encodeURIComponent(
                "Hola, quiero consultar por " + producto.nombre
            );

            boton.href = "https://wa.me/" + numeroWhatsApp + "?text=" + mensaje;
            boton.target = "_blank";
            boton.rel = "noopener noreferrer";

            tarjeta.append(imagen, nombre, precio, tallas, boton);

            contenedor.appendChild(tarjeta);

        });

        // SI NO EXISTEN PRODUCTOS

        if (productosFiltrados.length === 0) {
            contenedor.textContent =
                "Próximamente tendremos nuevas prendas.";
        }

    } catch (error) {

        console.error("Error inesperado al cargar productos:", error);

        contenedor.textContent =
            "Ocurrió un problema al cargar los productos.";

    }

}

// EJECUTAR

cargarProductosTienda();