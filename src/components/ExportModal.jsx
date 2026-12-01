// src/components/ExportModal.jsx
// Export des notes : période + statut, puis téléchargement (CSV / PDF) ou envoi par email.
import { useEffect, useMemo, useState } from "react";
import { FileSpreadsheet, FileText, Mail } from "lucide-react";
import API, { downloadExport } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Modal, Spinner } from "./ui";

const pad2 = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

function presetRange(preset) {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  switch (preset) {
    case "month":
      return { from: iso(new Date(y, m, 1)), to: iso(new Date(y, m + 1, 0)) };
    case "lastMonth":
      return { from: iso(new Date(y, m - 1, 1)), to: iso(new Date(y, m, 0)) };
    case "year":
      return { from: iso(new Date(y, 0, 1)), to: iso(new Date(y, 11, 31)) };
    case "lastYear":
      return { from: iso(new Date(y - 1, 0, 1)), to: iso(new Date(y - 1, 11, 31)) };
    default:
      return { from: "", to: "" };
  }
}

const PRESETS = [
  { value: "month", label: "Ce mois-ci" },
  { value: "lastMonth", label: "Mois dernier" },
  { value: "year", label: "Cette année" },
  { value: "lastYear", label: "Année dernière" },
  { value: "all", label: "Tout" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "Tous les statuts" },
  { value: "approved", label: "Approuvées (à rembourser)" },
  { value: "reimbursed", label: "Remboursées" },
  { value: "pending", label: "En attente" },
  { value: "rejected", label: "Refusées" },
];

export default function ExportModal({ open, onClose, isCompany }) {
  const toast = useToast();
  const { user } = useAuth();
  const emailBlocked = user?.emailVerified === false;

  const [preset, setPreset] = useState("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState("all");

  const [emailTo, setEmailTo] = useState("");
  const [message, setMessage] = useState("");

  const [busy, setBusy] = useState(null); // null | "csv" | "pdf" | "email"

  // valeurs par défaut à chaque ouverture
  useEffect(() => {
    if (!open) return;
    const r = presetRange("month");
    setPreset("month");
    setFrom(r.from);
    setTo(r.to);
    setStatus(isCompany ? "approved" : "all");
  }, [open, isCompany]);

  const choosePreset = (p) => {
    setPreset(p);
    const r = presetRange(p);
    setFrom(r.from);
    setTo(r.to);
  };

  const rangeError = from && to && from > to ? "La date de début doit précéder la date de fin." : "";

  const params = useMemo(() => {
    const p = { status };
    if (from) p.dateFrom = from;
    if (to) p.dateTo = to;
    return p;
  }, [from, to, status]);

  const fileBase = ["notes-de-frais", from, to].filter(Boolean).join("_");

  const download = async (format) => {
    try {
      setBusy(format);
      await downloadExport(format, params, `${fileBase}.${format}`);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Erreur lors de l'export.");
    } finally {
      setBusy(null);
    }
  };

  const sendEmail = async (e) => {
    e?.preventDefault();
    try {
      setBusy("email");
      const res = await API.post("/expenses/email", {
        to: emailTo.trim(),
        message: message.trim(),
        ...params,
      });
      const n = res.data?.count ?? 0;
      toast.success(`Email envoyé (${n} note${n > 1 ? "s" : ""}).`);
      setEmailTo("");
      setMessage("");
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Erreur lors de l'envoi de l'email.");
    } finally {
      setBusy(null);
    }
  };

  const disabled = Boolean(busy);

  return (
    <Modal
      open={open}
      onClose={() => !busy && onClose()}
      title="Exporter les notes de frais"
      description={
        isCompany
          ? "Notes de toute l’entreprise, sur la période et le statut choisis."
          : "Vos notes de frais, sur la période et le statut choisis."
      }
      size="lg"
    >
      <div className="space-y-6">
        {/* ---- Sélection ---- */}
        <section className="space-y-4">
          <div>
            <span className="label">Période</span>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => choosePreset(p.value)}
                  disabled={disabled}
                  className={`rounded-full border px-3 py-1 text-sm font-medium transition ${
                    preset === p.value
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="export-from" className="label">
                Du
              </label>
              <input
                id="export-from"
                type="date"
                className="input"
                value={from}
                max={to || undefined}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setPreset("custom");
                }}
                disabled={disabled}
              />
            </div>
            <div>
              <label htmlFor="export-to-date" className="label">
                Au
              </label>
              <input
                id="export-to-date"
                type="date"
                className="input"
                value={to}
                min={from || undefined}
                onChange={(e) => {
                  setTo(e.target.value);
                  setPreset("custom");
                }}
                disabled={disabled}
              />
            </div>
            <div>
              <label htmlFor="export-status" className="label">
                Statut
              </label>
              <select
                id="export-status"
                className="input"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={disabled}
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {rangeError && <p className="text-sm text-rose-600">{rangeError}</p>}
        </section>

        {/* ---- Téléchargement ---- */}
        <section>
          <span className="label">Télécharger</span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              className="btn btn-secondary justify-center"
              onClick={() => download("csv")}
              disabled={disabled || Boolean(rangeError)}
            >
              {busy === "csv" ? <Spinner className="size-4" /> : <FileSpreadsheet className="size-4" />}
              Tableur (CSV)
            </button>
            <button
              type="button"
              className="btn btn-secondary justify-center"
              onClick={() => download("pdf")}
              disabled={disabled || Boolean(rangeError)}
            >
              {busy === "pdf" ? <Spinner className="size-4" /> : <FileText className="size-4" />}
              Récapitulatif (PDF)
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Le CSV s’ouvre directement dans Excel ou LibreOffice.
          </p>
        </section>

        {/* ---- Email ---- */}
        <form onSubmit={sendEmail} className="space-y-3 border-t border-slate-100 pt-5">
          <span className="label">Ou envoyer par email</span>
          {emailBlocked ? (
            <p className="-mt-1 text-xs text-amber-700">
              Confirmez d’abord votre adresse email (lien reçu à l’inscription) pour envoyer par email.
              Le téléchargement reste disponible.
            </p>
          ) : (
            <p className="-mt-1 text-xs text-slate-500">
              Le CSV, le PDF et jusqu’à 10 justificatifs sont joints.
            </p>
          )}
          <input
            id="export-email"
            type="email"
            value={emailTo}
            onChange={(e) => setEmailTo(e.target.value)}
            placeholder="comptabilite@entreprise.com"
            className="input"
            aria-label="Destinataire"
            disabled={disabled || emailBlocked}
          />
          <textarea
            id="export-msg"
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Message (optionnel)"
            className="input resize-none"
            aria-label="Message"
            disabled={disabled || emailBlocked}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={disabled || emailBlocked || !emailTo.trim() || Boolean(rangeError)}
            >
              {busy === "email" ? <Spinner className="size-4" /> : <Mail className="size-4" />}
              {busy === "email" ? "Envoi..." : "Envoyer"}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
