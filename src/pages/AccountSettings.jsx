// src/pages/AccountSettings.jsx
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { isCompanyLead, roleLabel } from "../utils/roles";
import { KeyRound, LogOut, Save, Trash2, UserRound } from "lucide-react";
import API from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Alert, Avatar, Modal, PageHeader, Spinner } from "../components/ui";

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="card grid gap-6 p-5 sm:p-6 lg:grid-cols-3 lg:gap-10">
      <div>
        <div className="flex items-center gap-2">
          <Icon className="size-[18px] text-slate-400" />
          <h2 className="font-semibold text-slate-900">{title}</h2>
        </div>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      <div className="lg:col-span-2">{children}</div>
    </section>
  );
}

export default function AccountSettings() {
  const { user, logout, refreshMe } = useAuth();
  const toast = useToast();

  // =========================
  // PROFIL (nom uniquement)
  // =========================
  const [name, setName] = useState(user?.name || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const canSaveName = useMemo(
    () => name.trim().length >= 2 && name.trim() !== (user?.name || ""),
    [name, user]
  );

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      await API.patch("/auth/me", { name: name.trim() });
      await refreshMe(); // met à jour le nom affiché dans la barre latérale
      toast.success("Profil mis à jour.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de la sauvegarde.");
    } finally {
      setSavingProfile(false);
    }
  };

  // =========================
  // MOT DE PASSE
  // =========================
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword.length < 8) {
      setPasswordError("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      setLoadingPassword(true);

      const res = await API.post("/auth/change-password", {
        currentPassword,
        newPassword,
      });

      setPasswordSuccess(
        (res.data?.message || "Mot de passe modifié.") + " Vous allez être déconnecté."
      );

      // sécurité : logout forcé après succès
      setTimeout(() => logout(), 1200);
    } catch (err) {
      setPasswordError(
        err.response?.data?.message ||
          "Erreur lors du changement de mot de passe."
      );
    } finally {
      setLoadingPassword(false);
    }
  };

  // =========================
  // SUPPRESSION DU COMPTE
  // =========================
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const canDelete = deletePassword.length > 0 && deleteConfirmText.trim().toUpperCase() === "SUPPRIMER";

  const closeDelete = () => {
    if (deleting) return;
    setDeleteOpen(false);
    setDeletePassword("");
    setDeleteConfirmText("");
    setDeleteError("");
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!canDelete) return;
    setDeleteError("");
    try {
      setDeleting(true);
      await API.delete("/auth/me", { data: { password: deletePassword } });
      toast.success("Votre compte et vos données ont été supprimés.");
      logout();
    } catch (err) {
      setDeleteError(err.response?.data?.message || "Erreur lors de la suppression du compte.");
      setDeleting(false);
    }
  };

  const isAdmin = user?.role === "admin";
  const isCompanyManager = isCompanyLead(user);
  const accountLabel = roleLabel(user);

  return (
    <div className="space-y-8">
      <PageHeader title="Paramètres" description="Gérez votre profil et la sécurité de votre compte." />

      {/* Carte identité */}
      <div className="card flex items-center gap-4 p-5 sm:p-6">
        <Avatar name={user?.name} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-slate-900">{user?.name}</p>
          <p className="truncate text-sm text-slate-500">{user?.email}</p>
        </div>
        <span className="badge ml-auto bg-brand-50 text-brand-700 ring-brand-600/20">{accountLabel}</span>
      </div>

      <Section icon={UserRound} title="Profil" description="Votre nom apparaît sur vos notes de frais.">
        <form onSubmit={handleSaveProfile} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="label">
                Nom complet
              </label>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="input" />
            </div>
            <div>
              <label htmlFor="email" className="label">
                Adresse email
              </label>
              <input id="email" value={user?.email || ""} disabled className="input" />
              <p className="hint">L’adresse email ne peut pas être modifiée.</p>
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={!canSaveName || savingProfile} className="btn btn-primary">
              {savingProfile ? <Spinner className="size-4" /> : <Save className="size-4" />}
              Enregistrer
            </button>
          </div>
        </form>
      </Section>

      <Section
        icon={KeyRound}
        title="Mot de passe"
        description="Après le changement, vous serez automatiquement déconnecté."
      >
        <form onSubmit={handleChangePassword} className="space-y-5">
          {passwordError && <Alert>{passwordError}</Alert>}
          {passwordSuccess && <Alert tone="success">{passwordSuccess}</Alert>}

          <div>
            <label htmlFor="current-password" className="label">
              Mot de passe actuel
            </label>
            <input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="input"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="new-password" className="label">
                Nouveau mot de passe
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                className="input"
              />
              <p className="hint">8 caractères minimum.</p>
            </div>
            <div>
              <label htmlFor="confirm-password" className="label">
                Confirmation
              </label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="input"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={loadingPassword} className="btn btn-primary">
              {loadingPassword ? <Spinner className="size-4" /> : <KeyRound className="size-4" />}
              Changer le mot de passe
            </button>
          </div>
        </form>
      </Section>

      <Section icon={LogOut} title="Session" description="Déconnectez-vous de cet appareil.">
        <div className="flex justify-end">
          <button type="button" onClick={logout} className="btn btn-secondary text-rose-600 hover:text-rose-700">
            <LogOut className="size-4" />
            Se déconnecter
          </button>
        </div>
      </Section>

      <Section
        icon={Trash2}
        title="Supprimer mon compte"
        description="Suppression définitive de votre compte et de vos données."
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Votre compte, toutes vos notes de frais et leurs justificatifs seront effacés
            définitivement. Cette action est irréversible.
            {isCompanyManager &&
              " Si vous êtes le dernier membre de votre entreprise, celle-ci sera également supprimée."}
          </p>
          <p className="text-sm text-slate-500">
            Pour en savoir plus, consultez la{" "}
            <Link to="/confidentialite" className="font-medium text-brand-600 hover:text-brand-700">
              politique de confidentialité
            </Link>
            .
          </p>
          {isAdmin && (
            <Alert tone="info">
              Un compte administrateur ne peut pas être supprimé depuis cette page.
            </Alert>
          )}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              disabled={isAdmin}
              className="btn bg-rose-600 text-white hover:bg-rose-700"
            >
              <Trash2 className="size-4" />
              Supprimer mon compte
            </button>
          </div>
        </div>
      </Section>

      <Modal
        open={deleteOpen}
        onClose={closeDelete}
        size="sm"
        title="Supprimer définitivement votre compte ?"
        description="Vos notes de frais et justificatifs seront effacés. Cette action est irréversible."
        footer={
          <>
            <button type="button" onClick={closeDelete} disabled={deleting} className="btn btn-secondary">
              Annuler
            </button>
            <button
              type="submit"
              form="delete-account-form"
              disabled={!canDelete || deleting}
              className="btn bg-rose-600 text-white hover:bg-rose-700"
            >
              {deleting ? <Spinner className="size-4" /> : <Trash2 className="size-4" />}
              Supprimer définitivement
            </button>
          </>
        }
      >
        <form id="delete-account-form" onSubmit={handleDeleteAccount} className="space-y-5">
          {deleteError && <Alert>{deleteError}</Alert>}
          <div>
            <label htmlFor="delete-password" className="label">
              Mot de passe
            </label>
            <input
              id="delete-password"
              type="password"
              autoComplete="current-password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              disabled={deleting}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="delete-confirm" className="label">
              Tapez <span className="font-mono font-semibold">SUPPRIMER</span> pour confirmer
            </label>
            <input
              id="delete-confirm"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              disabled={deleting}
              autoComplete="off"
              className="input"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
