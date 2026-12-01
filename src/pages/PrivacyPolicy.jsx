import { Link } from "react-router-dom";
import LegalLayout, { LEGAL, LegalSection } from "../components/LegalLayout";

const DATA_ROWS = [
  {
    what: "Compte : nom, adresse email, mot de passe (chiffré, jamais stocké en clair)",
    why: "Créer et sécuriser votre compte",
    basis: "Exécution du contrat",
  },
  {
    what: "Type de compte, entreprise de rattachement, rôle",
    why: "Organiser la validation des notes au sein d'une entreprise",
    basis: "Exécution du contrat",
  },
  {
    what: "Notes de frais : intitulé, montant, date, catégorie, description, statut",
    why: "Fournir le service de gestion des notes de frais",
    basis: "Exécution du contrat",
  },
  {
    what: "Justificatifs (photos, PDF)",
    why: "Justifier les dépenses, scan automatique sur demande",
    basis: "Exécution du contrat",
  },
  {
    what: "Journal d'actions : action effectuée, date, adresse IP, navigateur",
    why: "Sécurité du service et traçabilité des validations",
    basis: "Intérêt légitime",
  },
];

const PROCESSORS = [
  ["MongoDB Atlas (MongoDB, Inc.)", "Base de données", "Union européenne"],
  ["Cloudflare R2 (Cloudflare, Inc.)", "Stockage des justificatifs", "Monde (société américaine)"],
  ["Render (Render Services, Inc.)", "Hébergement de l'API", "États-Unis / Europe"],
  ["Vercel (Vercel Inc.)", "Hébergement du site", "Monde (société américaine)"],
  ["Anthropic (Anthropic, PBC)", "Lecture automatique des justificatifs (scan IA)", "États-Unis"],
  ["Prestataire d'envoi d'emails", "Envoi des emails du service", "[À COMPLÉTER]"],
];

export default function PrivacyPolicy() {
  return (
    <LegalLayout title="Politique de confidentialité">
      <LegalSection title="Responsable du traitement">
        <p>
          {LEGAL.editorName}, {LEGAL.editorAddress}. Pour toute question relative à vos données :{" "}
          {LEGAL.contactEmail}.
        </p>
      </LegalSection>

      <LegalSection title="Données collectées et finalités">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-900">
              <tr>
                <th className="py-2 pr-4 font-semibold">Données</th>
                <th className="py-2 pr-4 font-semibold">Pourquoi</th>
                <th className="py-2 font-semibold">Base légale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DATA_ROWS.map((r) => (
                <tr key={r.what} className="align-top">
                  <td className="py-2 pr-4">{r.what}</td>
                  <td className="py-2 pr-4">{r.why}</td>
                  <td className="py-2 whitespace-nowrap">{r.basis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Le site n'utilise ni cookie publicitaire ni outil de mesure d'audience. Votre session
          est conservée dans le stockage local de votre navigateur, uniquement pour vous garder
          connecté.
        </p>
      </LegalSection>

      <LegalSection title="Qui a accès à vos données">
        <p>
          En compte solo, vous êtes seul à voir vos notes. En compte entreprise, les managers de
          votre entreprise voient vos notes et justificatifs pour les valider. L'administrateur du
          site peut accéder aux comptes pour assurer le support et la maintenance. Vos données ne
          sont jamais vendues.
        </p>
      </LegalSection>

      <LegalSection title="Sous-traitants et transferts hors de l'Union européenne">
        <p>Le service s'appuie sur les prestataires suivants :</p>
        <ul className="list-disc space-y-1 pl-5">
          {PROCESSORS.map(([name, role, where]) => (
            <li key={name}>
              <strong>{name}</strong> — {role} — {where}
            </li>
          ))}
        </ul>
        <p>
          Certains de ces prestataires sont établis aux États-Unis. Les transferts sont encadrés
          par le cadre de protection des données UE–États-Unis (Data Privacy Framework) ou par les
          clauses contractuelles types de la Commission européenne.
        </p>
        <p>
          Lorsque vous utilisez le scan IA, l'image du justificatif est transmise à Anthropic
          pour en extraire le montant, la date et la catégorie. Selon ses conditions
          commerciales, Anthropic n'utilise pas ces données pour entraîner ses modèles.
        </p>
      </LegalSection>

      <LegalSection title="Durée de conservation">
        <p>
          Vos données sont conservées tant que votre compte existe. Lorsque vous supprimez votre
          compte, votre profil, vos notes de frais et vos justificatifs sont effacés
          immédiatement. Le journal d'actions conserve uniquement des identifiants techniques,
          sans nom ni adresse email, pendant [À COMPLÉTER : durée, ex. 1 an] à des fins de
          sécurité.
        </p>
      </LegalSection>

      <LegalSection title="Vos droits">
        <p>
          Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation,
          d'opposition et de portabilité de vos données. Vous pouvez :
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>modifier votre nom depuis la page Paramètres ;</li>
          <li>
            supprimer votre compte et toutes vos données depuis la page{" "}
            <Link to="/settings" className="font-medium text-brand-600 hover:text-brand-700">
              Paramètres
            </Link>{" "}
            (section « Supprimer mon compte ») ;
          </li>
          <li>exercer vos autres droits en écrivant à {LEGAL.contactEmail}.</li>
        </ul>
        <p>
          Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une
          réclamation à la CNIL (www.cnil.fr).
        </p>
      </LegalSection>

      <LegalSection title="Sécurité">
        <p>
          Les échanges sont chiffrés (HTTPS), les mots de passe sont hachés, les justificatifs
          sont stockés dans un espace privé et ne sont servis qu'aux personnes autorisées, et le
          nombre de tentatives de connexion est limité.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
