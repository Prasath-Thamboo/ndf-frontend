// Modale de modification d'une note de frais (PATCH /api/expenses/:id).
import { useEffect, useRef, useState } from "react";
import { Check, FileText, ImageUp, X } from "lucide-react";
import API from "../api";
import { useToast } from "../context/ToastContext";
import { Alert, CATEGORY_META, Modal, Spinner } from "./ui";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_SIZE = 5 * 1024 * 1024;

const toForm = (exp) => ({
  title: exp?.title || "",
  amount: exp?.amount ?? "",
  date: exp?.date ? new Date(exp.date).toISOString().slice(0, 10) : "",
  category: exp?.category || "autre",
  description: exp?.description || "",
});

/**
 * Une note peut être modifiée par son auteur :
 * - compte solo ou patron : toujours
 * - entreprise : tant qu'elle n'est ni validée ni remboursée
 */
export function canEditExpense(user, exp) {
  if (!user || !exp) return false;
  const ownerId = typeof exp.user === "object" && exp.user ? exp.user._id : exp.user;
  const userId = user._id || user.id;
  if (String(ownerId) !== String(userId)) return false;
  if (user.accountType === "solo" || !exp.companyId || user.role === "owner") return true;
  return exp.status === "pending" || exp.status === "rejected";
}

export default function EditExpenseModal({ expense, onClose, onSaved }) {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState(toForm(expense));
  const [receipt, setReceipt] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(toForm(expense));
    setReceipt(null);
    setError("");
  }, [expense]);

  const isRejected = expense?.status === "rejected";
  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const pickFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      toast.error("Format non supporté. Formats acceptés : JPG, PNG, WEBP, PDF.");
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error("Fichier trop volumineux (5 Mo maximum).");
      return;
    }
    setReceipt(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const initial = toForm(expense);
    const changed = Object.keys(form).filter((k) => String(form[k]) !== String(initial[k]));
    if (!changed.length && !receipt) {
      setError("Aucune modification à enregistrer.");
      return;
    }

    const data = new FormData();
    for (const k of changed) data.append(k, form[k]);
    if (receipt) data.append("receipt", receipt);

    try {
      setSaving(true);
      const res = await API.patch(`/expenses/${expense._id}`, data, { timeout: 60000 });
      toast.success(
        isRejected && res.data?.status === "pending"
          ? "Note modifiée et renvoyée en validation."
          : "Note modifiée."
      );
      onSaved?.(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la modification.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={!!expense}
      onClose={() => !saving && onClose()}
      title="Modifier la note"
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
            Annuler
          </button>
          <button type="submit" form="edit-expense-form" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner className="size-4" /> : <Check className="size-4" />}
            {isRejected ? "Enregistrer et renvoyer" : "Enregistrer"}
          </button>
        </>
      }
    >
      <form id="edit-expense-form" onSubmit={handleSubmit} className="space-y-5">
        {isRejected && (
          <Alert tone="info">
            <p className="font-medium">Note refusée{expense.rejectionReason ? " :" : ""}</p>
            {expense.rejectionReason && <p className="mt-0.5">« {expense.rejectionReason} »</p>}
            <p className="mt-1">Une fois corrigée, elle repartira en validation auprès de votre manager.</p>
          </Alert>
        )}
        {error && <Alert>{error}</Alert>}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="edit-title" className="label">
              Titre
            </label>
            <input id="edit-title" className="input" value={form.title} onChange={setField("title")} required />
          </div>

          <div>
            <label htmlFor="edit-amount" className="label">
              Montant
            </label>
            <div className="relative">
              <input
                id="edit-amount"
                className="input tabular pr-10"
                type="number"
                step="0.01"
                min="0.01"
                inputMode="decimal"
                value={form.amount}
                onChange={setField("amount")}
                required
              />
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-sm font-medium text-slate-400">
                €
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="edit-date" className="label">
              Date
            </label>
            <input
              id="edit-date"
              className="input"
              type="date"
              value={form.date}
              onChange={setField("date")}
              required
            />
          </div>
        </div>

        <div>
          <p className="label">Catégorie</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {Object.entries(CATEGORY_META).map(([value, meta]) => {
              const Icon = meta.icon;
              const active = form.category === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, category: value }))}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "border-brand-500 bg-brand-50/60 text-brand-700 ring-4 ring-brand-500/10"
                      : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span className={`grid size-7 place-items-center rounded-lg ${meta.className}`}>
                    <Icon className="size-4" />
                  </span>
                  {meta.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="edit-description" className="label">
            Description <span className="font-normal text-slate-400">(optionnel)</span>
          </label>
          <textarea
            id="edit-description"
            className="input resize-none"
            rows={2}
            value={form.description}
            onChange={setField("description")}
          />
        </div>

        <div>
          <p className="label">Justificatif</p>
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED.join(",")}
            onChange={pickFile}
            className="hidden"
          />
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
            <FileText className="size-5 shrink-0 text-slate-400" />
            <p className="min-w-0 flex-1 truncate text-sm text-slate-700">
              {receipt
                ? receipt.name
                : expense?.receipt?.path
                  ? expense.receipt.originalName || "Justificatif actuel"
                  : "Aucun justificatif"}
            </p>
            {receipt ? (
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Annuler le remplacement"
              >
                <X className="size-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-ghost btn-sm"
              >
                <ImageUp className="size-4" />
                {expense?.receipt?.path ? "Remplacer" : "Ajouter"}
              </button>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}
