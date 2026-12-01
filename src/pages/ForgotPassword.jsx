import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";
import API from "../api";
import AuthLayout from "../components/AuthLayout";
import { Alert, Spinner } from "../components/ui";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sentMessage, setSentMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Veuillez renseigner votre adresse email.");
      return;
    }

    try {
      setLoading(true);
      const res = await API.post("/auth/forgot-password", { email: email.trim() });
      setSentMessage(res.data?.message || "Email envoyé.");
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Mot de passe oublié"
      subtitle="Indiquez votre adresse email : nous vous enverrons un lien pour en choisir un nouveau."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700"
        >
          <ArrowLeft className="size-4" />
          Retour à la connexion
        </Link>
      }
    >
      {error && (
        <div className="mb-5">
          <Alert>{error}</Alert>
        </div>
      )}

      {sentMessage ? (
        <div className="space-y-4">
          <Alert tone="success">{sentMessage}</Alert>
          <p className="text-sm text-slate-500">
            Le lien est valable 1 heure. Pensez à vérifier vos courriers indésirables.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="label">
              Adresse email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@entreprise.com"
              autoFocus
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
            {loading ? (
              <>
                <Spinner className="size-4" />
                Envoi...
              </>
            ) : (
              <>
                <Mail className="size-4" />
                Envoyer le lien
              </>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
