// src/components/VerifyEmailBanner.jsx
// Rappel affiché tant que l'adresse email n'est pas confirmée.
import { useState } from "react";
import { MailWarning } from "lucide-react";
import API from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Spinner } from "./ui";

export default function VerifyEmailBanner() {
  const { user, refreshMe } = useAuth();
  const toast = useToast();
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);

  if (!user || user.emailVerified !== false) return null;

  const resend = async () => {
    try {
      setSending(true);
      const res = await API.post("/auth/resend-verification");
      toast.success(res.data?.message || "Email envoyé.");
    } catch (e) {
      if (e.response?.status === 400) {
        // déjà confirmée (ex. dans un autre onglet)
        await refreshMe().catch(() => {});
      } else {
        toast.error(e.response?.data?.message || "Impossible d'envoyer l'email.");
      }
    } finally {
      setSending(false);
    }
  };

  // après avoir cliqué sur le lien dans un autre onglet
  const recheck = async () => {
    try {
      setChecking(true);
      const me = await refreshMe();
      if (me?.emailVerified === false) toast.error("L'adresse n'est pas encore confirmée.");
      else toast.success("Adresse confirmée.");
    } catch {
      toast.error("Impossible de vérifier pour le moment.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2.5">
        <MailWarning className="mt-0.5 size-4 shrink-0" />
        <p>
          Confirmez votre adresse <span className="font-semibold">{user.email}</span> grâce au lien
          reçu par email. En attendant, l’envoi de notes par email est désactivé.
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={recheck}
          className="btn btn-sm border border-amber-300 bg-white text-amber-900 hover:bg-amber-100"
          disabled={checking || sending}
        >
          {checking ? <Spinner className="size-3.5" /> : null}
          J’ai confirmé
        </button>
        <button
          type="button"
          onClick={resend}
          className="btn btn-sm bg-amber-600 text-white hover:bg-amber-700"
          disabled={sending || checking}
        >
          {sending ? <Spinner className="size-3.5" /> : null}
          Renvoyer l’email
        </button>
      </div>
    </div>
  );
}
