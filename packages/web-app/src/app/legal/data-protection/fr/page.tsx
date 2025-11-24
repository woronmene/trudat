import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function DataProtectionFR() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto rounded-lg shadow-lg p-8" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }} style={{ position: 'relative', zIndex: 1 }}>
          <h1 className="text-3xl font-bold mb-6" style={{ color: colors.text.primary }}>
            Protection des Données
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Notre Engagement en Matière de Protection des Données
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Nous nous engageons à protéger vos données conformément aux lois de protection des données applicables. 
                Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour assurer la sécurité de vos données.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Base Légale du Traitement
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Nous traitons vos données personnelles sur la base des motifs légaux suivants :
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li><strong>Consentement :</strong> Lorsque vous acceptez explicitement nos activités de traitement</li>
                <li><strong>Contrat :</strong> Pour remplir nos obligations contractuelles</li>
                <li><strong>Intérêt Légitime :</strong> Pour améliorer nos services et prévenir la fraude</li>
                <li><strong>Obligation Légale :</strong> Pour respecter les lois et réglementations applicables</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Mesures de Sécurité des Données
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Nous mettons en œuvre des mesures de sécurité complètes pour protéger vos données :
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li>Chiffrement de bout en bout pour la transmission des données</li>
                <li>Stockage sécurisé des données avec chiffrement de niveau industriel</li>
                <li>Audits de sécurité réguliers et évaluations de vulnérabilités</li>
                <li>Contrôles d'accès et mécanismes d'authentification</li>
                <li>Formation des employés sur les pratiques de protection des données</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Vos Droits de Protection des Données
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Conformément aux lois de protection des données applicables, vous avez les droits suivants :
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li><strong>Droit d'Accès :</strong> Demander des informations sur les données que nous détenons</li>
                <li><strong>Droit de Rectification :</strong> Demander la correction de données inexactes</li>
                <li><strong>Droit d'Effacement :</strong> Demander la suppression de vos données personnelles</li>
                <li><strong>Droit de Limitation :</strong> Limiter la façon dont nous utilisons vos données</li>
                <li><strong>Droit à la Portabilité :</strong> Recevoir vos données dans un format structuré</li>
                <li><strong>Droit d'Opposition :</strong> Vous opposer à certains types de traitement</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Conservation des Données
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Nous conservons vos données personnelles uniquement le temps nécessaire pour :
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li>Vous fournir nos services</li>
                <li>Respecter les obligations légales</li>
                <li>Résoudre les litiges et faire respecter les accords</li>
                <li>Maintenir la sécurité et prévenir la fraude</li>
              </ul>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Lorsque les données ne sont plus nécessaires, nous les supprimons ou les anonymisons de manière sécurisée.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Transferts Internationaux de Données
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Vos données peuvent être transférées et traitées dans des pays autres que le vôtre. 
                Nous nous assurons que ces transferts respectent les lois de protection des données applicables par :
              </p>
              <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                <li>Décisions d'adéquation des autorités compétentes</li>
                <li>Clauses contractuelles types</li>
                <li>Règles d'entreprise contraignantes</li>
                <li>Autres garanties appropriées</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Sous-traitants de Données
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Nous pouvons utiliser des fournisseurs de services tiers pour nous aider à exploiter notre plateforme. 
                Ces fournisseurs sont soigneusement sélectionnés et liés par des accords de protection des données 
                qui les obligent à protéger vos données selon les mêmes normes que nous.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Notification de Violation de Données
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                En cas de violation de données affectant vos données personnelles, 
                nous vous notifierons et les autorités compétentes conformément aux lois applicables. 
                Notre équipe de réponse aux incidents est formée pour gérer ces situations rapidement et efficacement.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Contacter Notre Délégué à la Protection des Données
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Si vous avez des questions sur nos pratiques de protection des données ou souhaitez exercer 
                vos droits, contactez notre Délégué à la Protection des Données :
              </p>
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <p className="text-gray-600 dark:text-gray-300">
                  <strong>Email :</strong> dpo@trudat.ai<br />
                  <strong>Adresse :</strong> TruDat Inc., [Adresse de l'entreprise]<br />
                  <strong>Téléphone :</strong> [Numéro de téléphone]
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Mises à Jour de cette Politique
              </h2>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                Nous pouvons mettre à jour cette Politique de Protection des Données de temps à autre pour refléter 
                les changements dans nos pratiques ou les lois applicables. Nous vous notifierons des changements 
                importants et vous donnerons l'occasion de consulter la politique mise à jour.
              </p>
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


