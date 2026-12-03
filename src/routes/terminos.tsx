import { createFileRoute, Link } from "@tanstack/react-router";

// Cambiá este mail por el de contacto real antes de publicar.
const CONTACT_EMAIL = "santiagodiazdev77@gmail.com";

export const Route = createFileRoute("/terminos")({
  head: () => ({
    meta: [{ title: "Términos — PitWall" }],
  }),
  component: Page,
});

function Page() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-10">
      <h1 className="text-3xl font-bold uppercase italic">Términos de uso</h1>
      <p className="text-sm text-muted-foreground">Última actualización: diciembre de 2026.</p>
      <p>
        PitWall es un proyecto personal y sin fines comerciales hecho por y para fans de la Fórmula
        1. No está afiliado a la Fórmula 1, a la FIA ni a ningún equipo o piloto. Fórmula 1, F1 y
        los nombres de equipos y pilotos pertenecen a sus respectivos titulares.
      </p>
      <p>
        Al crear una cuenta te comprometés a usar la página de forma respetuosa, a cuidar tu
        cuenta y a no subir contenido que no tengas derecho a compartir. Sos responsable de lo que
        publicás. Podemos eliminar cuentas o contenido que incumplan estas reglas.
      </p>
      <p>
        En PitWall hay espacios donde podés escribir mensajes, como los muros de las ligas y de
        cada Gran Premio. Esos mensajes pueden ser vistos por otras personas. No se permiten
        insultos, acoso, discriminación, spam, links ni datos personales de otras personas. Podemos
        borrar mensajes y suspender cuentas que incumplan estas reglas, sin aviso previo. Al
        publicar un mensaje nos autorizás a mostrarlo en la página mientras esté publicado. Si ves
        algo inapropiado, escribinos a {CONTACT_EMAIL}.
      </p>
      <p>
        Las cartas, sobres, puntos, rachas y rankings son virtuales y solo sirven para divertirse:
        no tienen valor económico ni se pueden canjear por dinero o premios. Los intercambios de
        cartas son un juego dentro de la página; no está permitido comprarlas ni venderlas por
        fuera. Podemos ajustar las reglas y el balance de los juegos cuando haga falta.
      </p>
      <p>
        Las fotos, fondos y demás imágenes de pilotos, equipos y carreras pertenecen a sus autores
        o titulares. Cuando conocemos la fuente, la indicamos (por ejemplo, en el crédito de cada
        fondo). Si sos titular de una imagen y querés que agreguemos el crédito o la quitemos,
        escribinos a {CONTACT_EMAIL}.
      </p>
      <p>
        La página se ofrece tal cual está: puede tener errores, cambiar o dejar de funcionar sin
        previo aviso. Los datos deportivos provienen de fuentes de terceros y pueden contener
        errores o demoras.
      </p>
      <p>
        Podemos actualizar estos términos. La fecha de arriba indica cuándo fue la última
        modificación.
      </p>
      <Link to="/registro" className="font-semibold text-primary hover:underline">
        Volver al registro
      </Link>
    </main>
  );
}