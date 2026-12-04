import type { Metadata } from "next";
import { CONTACT_EMAIL, LEGAL_UPDATED, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: `Qué datos recopila ${SITE_NAME}, para qué se usan y cómo eliminarlos.`,
};

export default function Page() {
  return (
    <>
      <h1>Política de privacidad</h1>
      <p>Última actualización: {LEGAL_UPDATED}</p>
      <p>
        {SITE_NAME} es una aplicación web para registrar torneos de Pokémon TCG, analizar tus resultados y
        compararte con otros jugadores. Esta política explica qué datos tratamos, para qué y qué control tienes
        sobre ellos.
      </p>

      <h2>1. Datos que recopilamos</h2>
      <ul>
        <li>
          <strong>Datos de tu cuenta de Google.</strong> Al iniciar sesión con Google recibimos tu nombre, tu
          dirección de correo electrónico y tu foto de perfil. No recibimos tu contraseña ni accedemos a tus
          contactos, archivos, correos u otros datos de tu cuenta de Google.
        </li>
        <li>
          <strong>Datos que tú registras.</strong> Torneos (nombre, fecha, tipo, formato, lugar, cantidad de
          jugadores, puesto y notas), el mazo que jugaste, y cada ronda (mazo rival, nombre del rival si decides
          anotarlo, resultado, formato de la partida, lanzamiento de moneda y turno).
        </li>
        <li>
          <strong>Preferencias.</strong> El nombre visible que elijas y si quieres aparecer en el ranking.
        </li>
        <li>
          <strong>Datos técnicos.</strong> Nuestros proveedores de alojamiento registran datos habituales de
          conexión (como dirección IP, navegador y fecha de acceso) para operar y proteger el servicio.
        </li>
      </ul>

      <h2>2. Para qué usamos tus datos</h2>
      <ul>
        <li>Identificarte y mantener tu sesión iniciada.</li>
        <li>Guardar tus torneos y mostrarte tus estadísticas y matchups.</li>
        <li>
          Elaborar el ranking y las estadísticas del meta a partir de los torneos que marques como “torneo de
          Moii”.
        </li>
        <li>Mantener la seguridad y el funcionamiento del servicio.</li>
      </ul>
      <p>No vendemos tus datos, no los usamos para publicidad y no enviamos correos promocionales.</p>

      <h2>3. Qué ven otros usuarios</h2>
      <ul>
        <li>
          <strong>Privado:</strong> tus torneos, rondas, notas y los nombres de tus rivales solo los ves tú.
        </li>
        <li>
          <strong>Visible para usuarios con sesión iniciada:</strong> si tienes torneos de Moii y la opción
          “Aparecer en el ranking” activada, se muestran tu nombre visible, tu foto de perfil, tu mazo más
          jugado y tus totales (torneos, récord, porcentaje de victorias y de monedas ganadas). Puedes
          desactivarlo en tu perfil en cualquier momento.
        </li>
        <li>
          <strong>Agregado y anónimo:</strong> las estadísticas del meta (qué mazos se juegan y cómo rinden)
          suman los torneos de Moii de todos los usuarios sin identificar a nadie.
        </li>
        <li>
          <strong>Mazos:</strong> el catálogo de mazos (combinaciones de Pokémon) es compartido entre todos
          los usuarios y no indica quién usó cada combinación.
        </li>
      </ul>

      <h2>4. Uso de los datos de Google</h2>
      <p>
        El uso que {SITE_NAME} hace de la información recibida de las API de Google cumple la{" "}
        <a href="https://developers.google.com/terms/api-services-user-data-policy" rel="noreferrer">
          Política de datos de usuario de los servicios de API de Google
        </a>
        , incluidos los requisitos de uso limitado. Solo solicitamos los permisos básicos de perfil y correo, y
        los usamos exclusivamente para crear tu cuenta e identificarte dentro de la aplicación.
      </p>

      <h2>5. Proveedores que tratan datos por nosotros</h2>
      <ul>
        <li>
          <strong>Supabase</strong>: base de datos y autenticación.
        </li>
        <li>
          <strong>Vercel</strong>: alojamiento de la aplicación.
        </li>
        <li>
          <strong>Google</strong>: inicio de sesión.
        </li>
        <li>
          <strong>Limitless TCG</strong>: las imágenes de los Pokémon se cargan desde sus servidores, por lo que
          tu navegador se conecta directamente a ellos al mostrarlas.
        </li>
      </ul>
      <p>
        Estos proveedores pueden almacenar o procesar datos en servidores ubicados fuera de tu país de
        residencia.
      </p>

      <h2>6. Cookies</h2>
      <p>
        Usamos únicamente las cookies necesarias para mantener tu sesión iniciada. No usamos cookies de
        publicidad ni de analítica de terceros.
      </p>

      <h2>7. Conservación y eliminación</h2>
      <p>
        Conservamos tus datos mientras tu cuenta exista. Puedes editar o eliminar tus torneos desde la
        aplicación cuando quieras. Para eliminar tu cuenta y todos tus datos, escríbenos a{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> desde el correo asociado a tu cuenta y lo
        haremos en un plazo máximo de 30 días. Las combinaciones de Pokémon que hayas agregado al catálogo
        compartido pueden mantenerse, ya sin vínculo contigo.
      </p>

      <h2>8. Tus derechos</h2>
      <p>
        Puedes solicitar acceso a tus datos, su rectificación o su eliminación, y oponerte a su tratamiento,
        escribiendo al correo de contacto. También puedes revocar el acceso de {SITE_NAME} a tu cuenta desde la{" "}
        <a href="https://myaccount.google.com/permissions" rel="noreferrer">
          configuración de tu cuenta de Google
        </a>
        .
      </p>

      <h2>9. Menores de edad</h2>
      <p>
        Para usar {SITE_NAME} necesitas una cuenta de Google, por lo que debes cumplir la edad mínima que Google
        exige en tu país. Si eres menor de edad, úsala con la autorización de tu madre, padre o tutor.
      </p>

      <h2>10. Seguridad</h2>
      <p>
        Las conexiones van cifradas (HTTPS) y el acceso a los datos está restringido por usuario en la base de
        datos. Ningún sistema es infalible, pero aplicamos medidas razonables para proteger tu información.
      </p>

      <h2>11. Cambios en esta política</h2>
      <p>
        Si modificamos esta política publicaremos la nueva versión en esta página con su fecha de
        actualización.
      </p>

      <h2>12. Contacto</h2>
      <p>
        Responsable: {SITE_NAME}. Para cualquier consulta sobre privacidad escribe a{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </>
  );
}
