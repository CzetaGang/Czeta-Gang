
const productos = [

    {
        nombre: "Polera Urban Crystal",
        categoria: "poleras",
        precio: 24990,
        talla: "S, M, L, XL",
        imagen: "img/productos/polera-1.jpg"
    },

    {
        nombre: "Poleron Crystal Black",
        categoria: "polerones",
        precio: 39990,
        talla: "M, L, XL",
        imagen: "img/productos/poleron-1.jpg"
    },

    {
        nombre: "Jean Destroy Brillos",
        categoria: "jeans",
        precio: 45990,
        talla: "38, 40, 42, 44",
        imagen: "img/productos/jean-1.jpg"
    },

    {
        nombre: "Pantalon Urban Fit",
        categoria: "pantalones",
        precio: 32990,
        talla: "S, M, L, XL",
        imagen: "img/productos/pantalon-1.jpg"
    }

];


// Número de WhatsApp de la tienda
const numeroWhatsApp = "569XXXXXXXX";

const contenedor = document.getElementById("productos");

const categoriaActual = document.body.dataset.categoria;

const productosFiltrados = productos.filter(producto =>
    producto.categoria === categoriaActual
);

if (contenedor) {

    productosFiltrados.forEach(producto => {

        const tarjeta = document.createElement("article");
        tarjeta.className = "producto";

        const imagen = document.createElement("img");
        imagen.src = producto.imagen;
        imagen.alt = producto.nombre;

        const nombre = document.createElement("h3");
        nombre.textContent = producto.nombre;

        const precio = document.createElement("p");
        precio.className = "precio";

        precio.textContent = producto.precio.toLocaleString("es-CL", {
            style: "currency",
            currency: "CLP",
            maximumFractionDigits: 0
        });

        const talla = document.createElement("p");
        talla.textContent = "Tallas: " + producto.talla;

        const boton = document.createElement("a");
        boton.className = "boton-whatsapp";
        boton.textContent = "CONSULTAR POR WHATSAPP";

        const mensaje = encodeURIComponent(
            "Hola, quiero consultar por " + producto.nombre
        );

        boton.href = "https://wa.me/" + numeroWhatsApp +
            "?text=" + mensaje;

        boton.target = "_blank";

        tarjeta.appendChild(imagen);
        tarjeta.appendChild(nombre);
        tarjeta.appendChild(precio);
        tarjeta.appendChild(talla);
        tarjeta.appendChild(boton);

        contenedor.appendChild(tarjeta);

    });

}
