
const formulario = document.getElementById("recuperar-form");
const mensaje = document.getElementById("mensaje");

async function comprobarRecuperacion() {

    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {

        mensaje.textContent =
            "El enlace no es válido o ha caducado. Solicita otro correo.";

        formulario.hidden = true;
    }
}

formulario.addEventListener("submit", async (e) => {

    e.preventDefault();

    const password =
        document.getElementById("nueva-password").value;

    if (password.length < 8) {
        mensaje.textContent =
            "La contraseña debe tener al menos 8 caracteres.";
        return;
    }

    const { error } = await supabaseClient.auth.updateUser({
        password: password
    });

    if (error) {
        mensaje.textContent =
            "No se pudo cambiar la contraseña: " + error.message;
        return;
    }

    mensaje.textContent =
        "¡Contraseña actualizada correctamente! Ya puedes ingresar.";

    formulario.reset();
});

comprobarRecuperacion();