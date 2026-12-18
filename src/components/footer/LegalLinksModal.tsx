import { useEffect, useRef, useState } from "react";

type LegalPageId =
  | "mentions"
  | "conditions"
  | "confidentialite"
  | "cookies"
  | "droits"
  | "traitements";

const pages: { id: LegalPageId; label: string }[] = [
  { id: "mentions", label: "Mentions légales" },
  { id: "conditions", label: "Conditions d’utilisation" },
  { id: "confidentialite", label: "Politique de confidentialité" },
  { id: "cookies", label: "Politique des cookies" },
  { id: "droits", label: "Vos droits RGPD" },
  { id: "traitements", label: "Traitement des données" },
];

function Content({ page }: { page: LegalPageId }) {
  switch (page) {
    case "mentions":
      return (
        <>
          <h3>Éditeur du site</h3>
          <p>
            [RAISON SOCIALE ET NOM COMMERCIAL]
            <br />
            [FORME JURIDIQUE ET CAPITAL SOCIAL, SI APPLICABLE]
            <br />
            Siège social : [ADRESSE COMPLÈTE]
            <br />
            SIRET : [NUMÉRO SIRET]
            <br />
            E-mail : [E-MAIL DE CONTACT] — Téléphone : [TÉLÉPHONE]
          </p>
          <h3>Directeur de la publication</h3>
          <p>[NOM ET PRÉNOM]</p>
          <h3>Hébergement</h3>
          <p>[NOM, ADRESSE ET COORDONNÉES DE L’HÉBERGEUR]</p>
          <h3>Propriété intellectuelle</h3>
          <p>
            Les contenus et éléments du site sont protégés par les droits de propriété
            intellectuelle applicables. Toute reproduction ou réutilisation non autorisée est
            interdite.
          </p>
        </>
      );
    case "conditions":
      return (
        <>
          <p>
            <strong>Dernière mise à jour :</strong> [DATE]
          </p>
          <h3>Objet et utilisation du site</h3>
          <p>
            Les présentes conditions encadrent l’accès au site [URL DU SITE] et l’utilisation des
            services réellement proposés. Elles doivent être adaptées au fonctionnement de SAP
            Studio avant publication.
          </p>
          <h3>Comptes et contenus</h3>
          <p>
            Les règles relatives aux comptes, aux informations fournies et aux contenus doivent
            décrire les fonctionnalités disponibles et les responsabilités de chaque partie.
          </p>
          <h3>Commandes et responsabilité</h3>
          <p>
            Les prix, modalités de commande, d’annulation et de remboursement, ainsi que les
            responsabilités liées aux services, restent à compléter selon l’activité réelle du site.
          </p>
          <h3>Modifications et droit applicable</h3>
          <p>
            Indiquer la date de la version applicable et vérifier les règles de droit français et de
            protection des consommateurs avant publication.
          </p>
        </>
      );
    case "confidentialite":
      return (
        <>
          <p>
            <strong>Dernière mise à jour :</strong> [DATE]
          </p>
          <h3>Responsable du traitement</h3>
          <p>
            [RAISON SOCIALE], situé(e) au [ADRESSE]. Contact : [E-MAIL DE CONFIDENTIALITÉ]. Délégué
            à la protection des données, si applicable : [NOM ET COORDONNÉES].
          </p>
          <h3>Données et finalités</h3>
          <p>
            Décrire les données effectivement collectées, les finalités et la base juridique
            applicable : contrat, obligation légale, intérêt légitime ou consentement, selon le
            traitement.
          </p>
          <h3>Destinataires et transferts</h3>
          <p>
            Compléter la liste des prestataires réellement utilisés, leurs rôles, les éventuels
            transferts hors de l’Espace économique européen et les garanties applicables.
          </p>
          <h3>Conservation et sécurité</h3>
          <p>
            Préciser les durées applicables aux comptes, demandes et journaux de sécurité, ainsi que
            les mesures de sécurité réellement mises en œuvre.
          </p>
          <h3>Paiement</h3>
          <p>
            [NOM ET COORDONNÉES DU PRESTATAIRE, DONNÉES TRANSMISES ET LIEN VERS SA POLITIQUE, SI LE
            SITE PROPOSE UN PAIEMENT]
          </p>
        </>
      );
    case "cookies":
      return (
        <>
          <p>
            <strong>Dernière mise à jour :</strong> [DATE]
          </p>
          <p>
            Répertorier les cookies et traceurs réellement utilisés, leur finalité, leur durée de
            conservation et leur éditeur.
          </p>
          <h3>Cookies nécessaires</h3>
          <p>[COOKIES STRICTEMENT NÉCESSAIRES ET DURÉE]</p>
          <h3>Cookies optionnels</h3>
          <p>
            [COOKIES D’ANALYSE, DE PUBLICITÉ OU AUTRES — OU CONFIRMER QU’IL N’Y EN A PAS]. Les
            traceurs non nécessaires ne doivent être activés qu’après le consentement requis.
          </p>
          <h3>Gérer vos choix</h3>
          <p>[LIEN OU BOUTON DE GESTION DES COOKIES]</p>
        </>
      );
    case "droits":
      return (
        <>
          <p>Selon les conditions prévues par la réglementation, vous pouvez demander :</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>l’accès à vos données personnelles et une copie de celles-ci ;</li>
            <li>la rectification de données inexactes ou incomplètes ;</li>
            <li>l’effacement de vos données, dans les cas prévus par la loi ;</li>
            <li>la limitation du traitement ou vous opposer à certains traitements ;</li>
            <li>la portabilité des données, lorsque ce droit s’applique ;</li>
            <li>le retrait de votre consentement, lorsque le traitement repose sur celui-ci.</li>
          </ul>
          <p>
            Pour exercer vos droits, contactez [E-MAIL DE CONFIDENTIALITÉ]. Une preuve d’identité
            pourra être demandée si nécessaire. Vous pouvez également adresser une réclamation à la
            CNIL.
          </p>
        </>
      );
    case "traitements":
      return (
        <>
          <p>
            Cette cartographie doit être vérifiée et adaptée aux fonctions réellement activées sur
            le site.
          </p>
          <h3>Comptes et demandes</h3>
          <ul className="list-disc space-y-2 pl-6">
            <li>Création et gestion des comptes : adresse e-mail et informations de compte.</li>
            <li>
              Demandes de contact ou de devis : coordonnées et informations nécessaires à leur
              traitement.
            </li>
            <li>Sécurité du service : données techniques nécessaires à la prévention des abus.</li>
          </ul>
          <h3>Prestataires</h3>
          <p>
            Service d’envoi d’e-mails : [NOM DU PRESTATAIRE]. Ajouter les prestataires réellement
            concernés, les données transmises, les lieux d’hébergement et les durées à vérifier dans
            leurs contrats et politiques.
          </p>
        </>
      );
  }
}

export function LegalLinksModal() {
  const [activePage, setActivePage] = useState<LegalPageId | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const selectedPage = pages.find((page) => page.id === activePage);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activePage && !dialog.open) dialog.showModal();
    if (!activePage && dialog.open) dialog.close();
  }, [activePage]);

  return (
    <>
      <nav aria-label="Informations légales">
        <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-secondary">
          Informations légales &amp; RGPD
        </h2>
        <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((page) => (
            <li key={page.id}>
              <button
                type="button"
                className="site-link text-left text-sm text-primary underline-offset-4 hover:underline"
                onClick={() => setActivePage(page.id)}
              >
                {page.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <dialog
        ref={dialogRef}
        aria-labelledby="legal-dialog-title"
        onClose={() => setActivePage(null)}
        onCancel={() => setActivePage(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) setActivePage(null);
        }}
        className="m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto border border-line bg-sand p-0 text-primary shadow-2xl backdrop:bg-black/60"
      >
        {selectedPage && (
          <div className="p-6 md:p-10">
            <div className="flex items-start justify-between gap-6 border-b border-line pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                  SAP Studio · Informations légales
                </p>
                <h2 id="legal-dialog-title" className="mt-2 text-3xl md:text-4xl">
                  {selectedPage.label}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Fermer la fenêtre"
                onClick={() => setActivePage(null)}
                className="site-link h-11 w-11 shrink-0 justify-center border border-line text-2xl hover:bg-sand-deep"
              >
                ×
              </button>
            </div>
            <aside className="my-6 border-l-4 border-secondary bg-sand-deep p-4 text-sm leading-6">
              <strong>Document de travail :</strong> les champs entre crochets et les pratiques
              mentionnées doivent être vérifiés et complétés avant publication. Ce contenu est une
              base de rédaction, pas un avis juridique.
            </aside>
            <div className="space-y-4 text-sm leading-7 [&_h3]:pt-3 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-secondary">
              {activePage && <Content page={activePage} />}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
