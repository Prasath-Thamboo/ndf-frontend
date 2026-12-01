import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound } from "lucide-react";
import API from "../api";
import AuthLayout from "../components/AuthLayout";
import { Alert, Spinner } from "../components/ui";

const MIN_LENGTH = 8;

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [linkInvalid, setLinkInvalid] = useState(!token);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < MIN_LENGTH) {
      setError(`Le mot de passe doit contenir au moins ${MIN_LENGTH} caractères.`);
      return;
    }
    if (password !== confirm) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    try {
      setLoading(true);
      await API.post("/auth/reset-password", { token, password });
      setDone(true);
    } catch (err) {
      if (err.response?.data?.code === "RESET_TOKEN_INVALID") {
        setLinkInvalid(true);
      } else {
        setError(err.response?.data?.message || "Une erreur est survenue. Réessayez.");
      }
    } finally {
      setLoading(false);
    }
  };

  const backToLogin = (
    <Link
      to="/login"
      className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700"
    >
      <ArrowLeft className="size-4" />
      Retour à la connexion
    </Link>
  );

  if (done) {
    return (
      <AuthLayout title="Mot de passe modifié" footer={null}>
        <div className="space-y-5">
          <Alert tone="success">
            Votre mot de passe a été réinitialisé. Vous pouvez maintenant vous connecter.
          </Alert>
          <Link to="/login" className="btn btn-primary w-full py-3">
            Se connecter
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </AuthLayout>
    );
  }

  if (linkInvalid) {
    return (
      <AuthLayout title="Lien invalide" footer={backToLogin}>
        <div className="space-y-5">
          <Alert>Ce lien de réinitialisation est invalide ou a expiré.</Alert>
          <Link to="/forgot-password" className="btn btn-primary w-full py-3">
            Faire une nouvelle demande
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Nouveau mot de passe"
      subtitle="Choisissez un nouveau mot de passe pour votre compte."
      footer={backToLogin}
    >
      {error && (
        <div className="mb-5">
          <Alert>{error}</Alert>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="password" className="label">
            Nouveau mot de passe
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className="input pr-11"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={`${MIN_LENGTH} caractères minimum`}
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirm" className="label">
            Confirmer le mot de passe
          </label>
          <input
            id="confirm"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            className="input"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
          {loading ? (
            <>
              <Spinner className="size-4" />
              Enregistrement...
            </>
          ) : (
            <>
              <KeyRound className="size-4" />
              Enregistrer le mot de passe
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
