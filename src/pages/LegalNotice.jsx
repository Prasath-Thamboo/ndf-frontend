import { Link } from "react-router-dom";
import LegalLayout, { LEGAL, LegalSection } from "../components/LegalLayout";

export default function LegalNotice() {
  return (
    <LegalLayout title="Mentions légales">
      <LegalSection title="Éditeur du site">
        <p>
          Le site {LEGAL.siteName} est édité par :
          <br />
          {LEGAL.editorName}
          <br />
          {LEGAL.editorStatus}
          <br />
          {LEGAL.editorAddress}
          <br />
          Contact : {LEGAL.contactEmail}
        </p>
        <p>Directeur de la publication : {LEGAL.publicationDirector}</p>
      </LegalSection>

      <LegalSection title="Hébergement">
        <p>
          <strong>Site web</strong> : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723,
          États-Unis — vercel.com
        </p>
        <p>
          <strong>Serveur applicatif (API)</strong> : Render Services, Inc., 525 Brannan Street,
          Suite 300, San Francisco, CA 94107, États-Unis — render.com
        </p>
        <p>
          <strong>Base de données</strong> : MongoDB Atlas, MongoDB, Inc., 1633 Broadway, 38th
          Floor, New York, NY 10019, États-Unis — serveurs situés dans l'Union européenne
        </p>
        <p>
          <strong>Stockage des justificatifs</strong> : Cloudflare R2, Cloudflare, Inc., 101
          Townsend St, San Francisco, CA 94107, États-Unis — cloudflare.com
        </p>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          L'ensemble des éléments du site (textes, interface, logo, code) est la propriété de
          l'éditeur, sauf mention contraire. Toute reproduction sans autorisation est interdite.
          Les notes de frais et justificatifs déposés restent la propriété de leurs auteurs.
        </p>
      </LegalSection>

      <LegalSection title="Données personnelles">
        <p>
          Le traitement de vos données est décrit dans la{" "}
          <Link to="/confidentialite" className="font-medium text-brand-600 hover:text-brand-700">
            politique de confidentialité
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="Responsabilité">
        <p>
          Les montants et informations extraits automatiquement des justificatifs par
          l'intelligence artificielle sont proposés à titre d'aide à la saisie : il appartient à
          l'utilisateur de les vérifier avant de soumettre une note.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
