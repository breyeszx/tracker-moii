import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, LEGAL_UPDATED, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Condiciones del servicio",
  description: `Condiciones de uso de ${SITE_NAME}.`,
};

export default function Page() {
  return (
    <>
      <h1>Condiciones del servicio</h1>
      <p>Última actualización: {LEGAL_UPDATED}</p>
      <p>
        Al usar {SITE_NAME} aceptas estas condiciones. Si no estás de acuerdo con ellas, no uses la aplicación.
      </p>

      <h2>1. El servicio</h2>
      <p>
        {SITE_NAME} es una herramienta gratuita, hecha por y para la comunidad, que permite registrar torneos de
        Pokémon TCG, ver estadísticas personales y compararse con otros jugadores.
      </p>

      <h2>2. Tu cuenta</h2>
      <ul>
        <li>Para usar la aplicación debes iniciar sesión con una cuenta de Google.</li>
        <li>Eres responsable de la actividad realizada desde tu cuenta.</li>
        <li>Debes cumplir la edad mínima que Google exige para tener una cuenta en tu país.</li>
      </ul>

      <h2>3. Uso aceptable</h2>
      <p>Al usar {SITE_NAME} te comprometes a:</p>
      <ul>
        <li>Registrar resultados reales y no falsear datos para alterar el ranking.</li>
        <li>
          Marcar como “torneo de Moii” únicamente los torneos que realmente lo sean, ya que esos son los que
          cuentan para el ranking y las estadísticas globales.
        </li>
        <li>
          No usar nombres ofensivos, datos personales de terceros ni contenido ilegal en tu nombre visible ni en
          las notas.
        </li>
        <li>
          No intentar acceder a datos de otros usuarios, sobrecargar el servicio ni automatizar su uso sin
          autorización.
        </li>
      </ul>
      <p>
        Podemos corregir o eliminar contenido que incumpla estas reglas, y suspender o eliminar cuentas que las
        infrinjan.
      </p>

      <h2>4. Tu contenido</h2>
      <p>
        Los datos que registras siguen siendo tuyos. Nos autorizas a almacenarlos y a mostrarlos según lo
        descrito en la <Link href="/privacidad">Política de privacidad</Link>, incluida su aparición en el
        ranking y en las estadísticas agregadas cuando corresponda.
      </p>

      <h2>5. Propiedad intelectual</h2>
      <p>
        {SITE_NAME} es un proyecto de fans, no oficial. No está afiliado, patrocinado ni respaldado por
        Nintendo, Creatures Inc., GAME FREAK inc., The Pokémon Company ni Limitless TCG. Pokémon y los nombres
        e imágenes de los Pokémon son marcas y propiedad de sus respectivos titulares.
      </p>

      <h2>6. Disponibilidad y garantías</h2>
      <p>
        El servicio se ofrece “tal cual” y “según disponibilidad”, sin garantías de ningún tipo. Puede
        cambiar, interrumpirse o dejar de existir en cualquier momento, y no garantizamos que los datos se
        conserven indefinidamente ni que las estadísticas estén libres de errores. El ranking no tiene carácter
        oficial.
      </p>

      <h2>7. Limitación de responsabilidad</h2>
      <p>
        En la medida en que la ley lo permita, {SITE_NAME} no será responsable por daños derivados del uso o de
        la imposibilidad de uso del servicio, incluida la pérdida de datos.
      </p>

      <h2>8. Baja</h2>
      <p>
        Puedes dejar de usar el servicio cuando quieras y pedir la eliminación de tu cuenta y tus datos
        escribiendo a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>9. Cambios</h2>
      <p>
        Podemos actualizar estas condiciones. Publicaremos la versión vigente en esta página con su fecha de
        actualización; si sigues usando el servicio después de un cambio, se entiende que lo aceptas.
      </p>

      <h2>10. Ley aplicable</h2>
      <p>Estas condiciones se rigen por las leyes de la República de Chile.</p>

      <h2>11. Contacto</h2>
      <p>
        Para cualquier consulta escribe a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </>
  );
}
