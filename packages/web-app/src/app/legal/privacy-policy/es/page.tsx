import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';
export default function PrivacyPolicyES() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <div className="container mx-auto px-4 py-8"><div className="max-w-4xl mx-auto rounded-lg shadow-lg p-8" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }} style={{ position: 'relative', zIndex: 1 }}>
          <h1 className="text-3xl font-bold mb-6" style={{ color: colors.text.primary }}>
            Política de Privacidad
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Información que Recopilamos
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Recopilamos información que usted nos proporciona directamente, como cuando crea una cuenta, 
                participa en encuestas, o se comunica con nosotros. Esto puede incluir:
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li>Información de contacto (nombre, dirección de correo electrónico, número de teléfono)</li>
                <li>Información de la cuenta (nombre de usuario, contraseña)</li>
                <li>Contenido que usted crea (encuestas, comentarios, respuestas)</li>
                <li>Información de ubicación (cuando utiliza funciones basadas en ubicación)</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Cómo Utilizamos su Información
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Utilizamos la información que recopilamos para:
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li>Proporcionar, mantener y mejorar nuestros servicios</li>
                <li>Procesar transacciones y enviar información relacionada</li>
                <li>Enviar comunicaciones técnicas, actualizaciones y mensajes administrativos</li>
                <li>Responder a sus comentarios y preguntas</li>
                <li>Personalizar su experiencia y proporcionar contenido relevante</li>
                <li>Detectar, investigar y prevenir actividades fraudulentas</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Compartir Información
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                No vendemos, alquilamos ni compartimos su información personal con terceros, excepto:
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li>Con su consentimiento explícito</li>
                <li>Para cumplir con obligaciones legales</li>
                <li>Para proteger nuestros derechos y seguridad</li>
                <li>Con proveedores de servicios que nos ayudan a operar nuestra plataforma</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Seguridad de Datos
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Implementamos medidas de seguridad técnicas y organizativas apropiadas para proteger 
                su información personal contra acceso no autorizado, alteración, divulgación o destrucción.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Sus Derechos
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Usted tiene derecho a:
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li>Acceder a su información personal</li>
                <li>Corregir información inexacta</li>
                <li>Solicitar la eliminación de su información</li>
                <li>Oponerse al procesamiento de su información</li>
                <li>Portabilidad de datos</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Cookies y Tecnologías Similares
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Utilizamos cookies y tecnologías similares para mejorar su experiencia, analizar el uso 
                del sitio y personalizar contenido. Puede controlar el uso de cookies a través de la 
                configuración de su navegador.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Cambios a esta Política
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Podemos actualizar esta Política de Privacidad de vez en cuando. Le notificaremos sobre 
                cambios significativos enviando un aviso a la dirección de correo electrónico asociada 
                con su cuenta o publicando un aviso en nuestro sitio web.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Contacto
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Si tiene preguntas sobre esta Política de Privacidad o nuestras prácticas de privacidad, 
                contáctenos en:
              </p>
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <p className="text-gray-600 dark:text-gray-300">
                  <strong>Email:</strong> privacy@trudat.ai<br />
                  <strong>Dirección:</strong> TruDat Inc., [Dirección de la empresa]<br />
                  <strong>Teléfono:</strong> [Número de teléfono]
                </p>
              </div>
            </section>

            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-600">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                <strong>Última actualización:</strong> {new Date().toLocaleDateString('es-ES')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
