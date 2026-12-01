// src/pages/VerifyEmail.jsx
// Ouverte depuis le lien de l'email de confirmation : /verify-email?token=...
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import API from "../api";
import AuthLayout from "../components/AuthLayout";
import { Alert, Spinner } from "../components/ui";
import { useAuth } from "../context/AuthContext";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const { user, refreshMe } = useAuth();

  const [state, setState] = useState(token ? "loading" : "invalid"); // loading | done | invalid | error
  const [message, setMessage] = useState("");
  const sent = useRef(false); // le lien n'est utilisable qu'une fois : pas de double appel

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true;
    API.post("/auth/verify-email", { token })
      .then(async () => {
        setState("done");
        if (user) await refreshMe().catch(() => {});
      })
      .catch((err) => {
        if (err.response?.data?.code === "VERIFY_TOKEN_INVALID") setState("invalid");
        else {
          setState("error");
          setMessage(err.response?.data?.message || "Une erreur est survenue. Réessayez.");
        }
      });
  }, [token, user, refreshMe]);

  const next = user ? (
    <Link to="/dashboard" className="btn btn-primary w-full py-3">
      Aller au tableau de bord
      <ArrowRight className="size-4" />
    </Link>
  ) : (
    <Link to="/login" className="btn btn-primary w-full py-3">
      Se connecter
      <ArrowRight className="size-4" />
    </Link>
  );

  if (state === "loading") {
    return (
      <AuthLayout title="Confirmation en cours" footer={null}>
        <div className="grid place-items-center py-8">
          <Spinner className="size-6 text-brand-500" />
        </div>
      </AuthLayout>
    );
  }

  if (state === "done") {
    return (
      <AuthLayout title="Adresse confirmée" footer={null}>
        <div className="space-y-5">
          <Alert tone="success">Merci, votre adresse email est confirmée.</Alert>
          {next}
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={state === "invalid" ? "Lien invalide" : "Erreur"} footer={null}>
      <div className="space-y-5">
        <Alert>
          {state === "invalid"
            ? "Ce lien de confirmation est invalide, déjà utilisé ou expiré. Connectez-vous pour recevoir un nouvel email."
            : message}
        </Alert>
        {next}
      </div>
    </AuthLayout>
  );
}
