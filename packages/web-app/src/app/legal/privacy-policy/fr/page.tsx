import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyPolicyFR() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <div className="container mx-auto px-4 py-8 pt-24">
        <div className="max-w-4xl mx-auto rounded-lg shadow-lg p-8" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px', position: 'relative', zIndex: 1 }}>
          <h1 className="text-3xl font-bold mb-6" style={{ color: colors.text.primary }}>
            Politique de Confidentialité
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Informations que Nous Collectons
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Nous collectons les informations que vous nous fournissez directement, comme lorsque vous créez un compte, 
                participez à des sondages, ou communiquez avec nous. Cela peut inclure :
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li>Informations de contact (nom, adresse e-mail, numéro de téléphone)</li>
                <li>Informations de compte (nom d'utilisateur, mot de passe)</li>
                <li>Contenu que vous créez (sondages, commentaires, réponses)</li>
                <li>Informations de localisation (lorsque vous utilisez des fonctionnalités basées sur la localisation)</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Comment Nous Utilisons Vos Informations
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Nous utilisons les informations que nous collectons pour :
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li>Fournir, maintenir et améliorer nos services</li>
                <li>Traiter les transactions et envoyer des informations connexes</li>
                <li>Envoyer des communications techniques, des mises à jour et des messages administratifs</li>
                <li>Répondre à vos commentaires et questions</li>
                <li>Personnaliser votre expérience et fournir du contenu pertinent</li>
                <li>Détecter, enquêter et prévenir les activités frauduleuses</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Partage d'Informations
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Nous ne vendons, ne louons ni ne partageons vos informations personnelles avec des tiers, sauf :
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li>Avec votre consentement explicite</li>
                <li>Pour respecter les obligations légales</li>
                <li>Pour protéger nos droits et notre sécurité</li>
                <li>Avec des fournisseurs de services qui nous aident à exploiter notre plateforme</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Sécurité des Données
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles appropriées pour protéger 
                vos informations personnelles contre l'accès non autorisé, l'altération, la divulgation ou la destruction.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Vos Droits
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Vous avez le droit de :
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li>Accéder à vos informations personnelles</li>
                <li>Corriger les informations inexactes</li>
                <li>Demander la suppression de vos informations</li>
                <li>Vous opposer au traitement de vos informations</li>
                <li>Portabilité des données</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Cookies et Technologies Similaires
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Nous utilisons des cookies et des technologies similaires pour améliorer votre expérience, analyser l'utilisation 
                du site et personnaliser le contenu. Vous pouvez contrôler l'utilisation des cookies via les paramètres 
                de votre navigateur.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Modifications de cette Politique
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Nous pouvons mettre à jour cette Politique de Confidentialité de temps à autre. Nous vous notifierons des 
                changements importants en envoyant un avis à l'adresse e-mail associée à votre compte ou en publiant 
                un avis sur notre site web.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Contact
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Si vous avez des questions sur cette Politique de Confidentialité ou nos pratiques de confidentialité, 
                contactez-nous à :
              </p>
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <p className="text-gray-600 dark:text-gray-300">
                  <strong>Email :</strong> privacy@trudat.ai<br />
                  <strong>Adresse :</strong> TruDat Inc., [Adresse de l'entreprise]<br />
                  <strong>Téléphone :</strong> [Numéro de téléphone]
                </p>
              </div>
            </section>

            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-600">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                <strong>Dernière mise à jour :</strong> {new Date().toLocaleDateString('fr-FR')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
