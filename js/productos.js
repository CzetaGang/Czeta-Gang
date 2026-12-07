
const supabase = supabaseClient;

const numeroWhatsApp = "56941742413";

const contenedor = document.getElementById("productos");
const categoriaActual = document.body.dataset.categoria;

async function cargarProductosTienda() {

    if (!contenedor) return;

    contenedor.innerHTML = "Cargando productos...";

    const { data, error } = await supabase
        .from("productos")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error al cargar productos:", error.message);
        contenedor.textContent = "No se pudieron cargar los productos.";
        return;
    }

    contenedor.innerHTML = "";

    const productosFiltrados = data.filter(producto =>
        producto.categoria === categoriaActual
    );

    productosFiltrados.forEach(producto => {

        const tarjeta = document.createElement("article");
        tarjeta.className = "producto";

        const imagen = document.createElement("img");
        imagen.src = producto.imagen_url;
        imagen.alt = producto.nombre;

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
        tallas.textContent = "Tallas: " + producto.tallas;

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

    if (productosFiltrados.length === 0) {
        contenedor.textContent = "Próximamente tendremos nuevas prendas.";
    }
}

cargarProductosTienda();
