import { createFileRoute, Link } from "@tanstack/react-router";

// Cambiá este mail por el de contacto real antes de publicar.
const CONTACT_EMAIL = "santiagodiazdev77@gmail.com";

export const Route = createFileRoute("/privacidad")({
  head: () => ({
    meta: [{ title: "Privacidad — PitWall" }],
  }),
  component: Page,
});

function Page() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-10">
      <h1 className="text-3xl font-bold uppercase italic">Política de privacidad</h1>
      <p className="text-sm text-muted-foreground">Última actualización: diciembre de 2026.</p>
      <p>
        Al registrarte guardamos tu email y tu contraseña (esta última, de forma protegida por el
        servicio de autenticación que usamos). Además guardamos los datos de tu perfil (nombre de
        usuario, nombre visible, avatar, imagen de cabecera y pilotos favoritos), tus predicciones,
        tus ligas y amigos, tu actividad en los juegos (puntos y rachas), tu álbum de cartas y tus
        intercambios, y los mensajes que publicás en los muros.
      </p>
      <p>
        Usamos el almacenamiento de tu navegador para mantener tu sesión iniciada. Por ahora no
        usamos cookies de publicidad ni de analítica.
      </p>
      <p>
        Para que la página funcione usamos servicios de terceros: Supabase (base de datos,
        autenticación y almacenamiento de archivos), Netlify (alojamiento de la página) y Brevo
        (envío de los mails de la cuenta, como la confirmación de registro y la recuperación de
        contraseña; para eso recibe tu dirección de email).
      </p>
      <p>No vendemos tus datos.</p>
      <p>
        Si elegís un nombre de usuario, ese nombre, tu nombre visible, tu avatar y tus puntos de
        predicciones pueden aparecer en el ranking y en las búsquedas de otros usuarios. Podés
        desactivarlo cuando quieras en Ajustes → Privacidad. Tu email nunca se muestra a otras
        personas.
      </p>
      <p>
        Los mensajes que publicás en un muro (de una liga o de un Gran Premio) los pueden ver otras
        personas. Tu álbum de cartas y tu actividad en los juegos también pueden ser visibles para
        otros usuarios, por ejemplo en los rankings, en las ligas o al visitar tu perfil.
      </p>
      <p>
        Si agregás amigos, ellos pueden ver tus predicciones de las carreras cuyas predicciones ya
        cerraron. Para encontrarte, otra persona tiene que buscar tu nombre de usuario o tu nombre
        visible, y solo aparecés si tenés la visibilidad activada. Podés quitar a un amigo en
        cualquier momento.
      </p>
      <p>
        Si activás las notificaciones, guardamos los datos técnicos que tu navegador nos entrega
        para poder enviarte avisos (no incluyen tu ubicación). Podés desactivarlas en Ajustes →
        Notificaciones, y también podés elegir qué avisos recibir. Si mostrás tus favoritos en el
        perfil, otras personas que puedan verlo los ven; podés ocultarlos en Ajustes → Privacidad.
      </p>
      <p>
        Podés pedir acceso, corrección o eliminación de tus datos y de tu cuenta cuando quieras,
        escribiendo a {CONTACT_EMAIL}. Según la Ley 25.326 de Protección de los Datos Personales,
        la Agencia de Acceso a la Información Pública es el órgano de control y atiende las
        denuncias y reclamos de quienes consideren afectados sus derechos.
      </p>
      <p>
        Si cambiamos esta política, actualizamos la fecha de arriba.
      </p>
      <Link to="/registro" className="font-semibold text-primary hover:underline">
        Volver al registro
      </Link>
    </main>
  );
}