(function () {
  const FORMSPREE_ENDPOINT = "https://formspree.io/f/xljdpzve";

  const form = document.getElementById("form-contacto");
  if (!form) return;

  const btnEnviar = document.getElementById("btn-enviar");
  const aceptaPrivacidad = document.getElementById("acepta-privacidad");
  const estado = document.getElementById("estado-formulario");

  // El envío solo se habilita cuando la persona marca expresamente la casilla.
  const actualizarBoton = () => {
    btnEnviar.disabled = !aceptaPrivacidad.checked;
  };

  aceptaPrivacidad.addEventListener("change", actualizarBoton);
  actualizarBoton();

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (!aceptaPrivacidad.checked) {
      actualizarBoton();
      aceptaPrivacidad.focus();
      return;
    }

    btnEnviar.disabled = true;
    btnEnviar.textContent = "Enviando…";
    estado.className = "contacto-mensaje-estado";
    estado.textContent = "";

    try {
      const respuesta = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });

      if (respuesta.ok) {
        estado.textContent = "¡Mensaje enviado! Te responderemos pronto.";
        estado.className = "contacto-mensaje-estado exito";
        form.reset();
      } else {
        throw new Error("Error en el envío");
      }
    } catch (error) {
      estado.textContent =
        "No se pudo enviar el mensaje. Intenta de nuevo o escríbenos por WhatsApp.";
      estado.className = "contacto-mensaje-estado error";
    } finally {
      btnEnviar.textContent = "Enviar mensaje";
      actualizarBoton();
    }
  });
})();
