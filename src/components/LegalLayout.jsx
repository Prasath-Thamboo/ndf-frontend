// Mise en page commune aux pages légales (accessibles sans être connecté).
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Logo } from "./ui";

// ⚠️ À compléter avant la mise en ligne publique : ces informations sont obligatoires
// (loi pour la confiance dans l'économie numérique, art. 6 III, et RGPD art. 13).
export const LEGAL = {
  siteName: "Note de frais",
  editorName: "[À COMPLÉTER : nom et prénom, ou raison sociale]",
  editorStatus: "[À COMPLÉTER : particulier / entreprise individuelle, n° SIREN le cas échéant]",
  editorAddress: "[À COMPLÉTER : adresse postale]",
  contactEmail: "[À COMPLÉTER : adresse email de contact]",
  publicationDirector: "[À COMPLÉTER : nom du directeur de la publication]",
  lastUpdate: "24 novembre 2026",
};

export function LegalSection({ title, children }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <div className="space-y-3 text-[15px] leading-relaxed text-slate-600">{children}</div>
    </section>
  );
}

export default function LegalLayout({ title, children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link to="/">
            <Logo />
          </Link>
          <Link to="/" className="btn btn-secondary btn-sm">
            <ArrowLeft className="size-4" />
            Retour
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">Dernière mise à jour : {LEGAL.lastUpdate}</p>
        <div className="card mt-8 space-y-8 p-6 sm:p-8">{children}</div>

        <nav className="mt-8 flex justify-center gap-6 text-sm text-slate-500">
          <Link to="/mentions-legales" className="hover:text-slate-700">
            Mentions légales
          </Link>
          <Link to="/confidentialite" className="hover:text-slate-700">
            Politique de confidentialité
          </Link>
        </nav>
      </main>
    </div>
  );
}
