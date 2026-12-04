import React from 'react';

export default function InformationsLegalesPage() {
  return (
    <div className="min-h-screen bg-[#F7F4EE] py-16 text-[#141312]">
      <div className="mx-auto max-w-4xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5B22]">
            INFORMATIONS RÉGLEMENTAIRES
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#141312]">
            Mentions légales, Confidentialité & CGV
          </h1>
        </div>

        <section id="mentions" className="border-t border-[#141312]/12 pt-8">
          <h2 className="font-serif text-2xl font-semibold">Mentions légales</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#141312]/75">
            Ce site présente la maison Al Madina Boucherie. Les informations juridiques
            complètes (raison sociale, immatriculation, siège social et responsable de publication)
            peuvent être complétées avant la mise en production officielle.
          </p>
        </section>

        <section id="confidentialite" className="border-t border-[#141312]/12 pt-8">
          <h2 className="font-serif text-2xl font-semibold">
            Politique de confidentialité
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#141312]/75">
            Les coordonnées collectées lors du passage de commande ou via le formulaire de contact
            (nom, téléphone, adresse et créneau de livraison) sont utilisées exclusivement pour
            préparer, confirmer et livrer vos commandes Al Madina Boucherie.
          </p>
        </section>

        <section id="cgv" className="border-t border-[#141312]/12 pt-8">
          <h2 className="font-serif text-2xl font-semibold">
            Conditions générales de vente
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#141312]/75">
            Les produits vendus au kilogramme peuvent faire l’objet d’une légère variation liée à
            la découpe artisanale. Les commandes enregistrées sont confirmées par notre équipe
            selon les disponibilités du comptoir et les créneaux convenus.
          </p>
        </section>
      </div>
    </div>
  );
}
