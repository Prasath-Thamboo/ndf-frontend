// Rôles (miroir de backend/utils/roles.js)
// employee < manager < owner (le patron, un seul par entreprise) ; admin = administrateur du site

export const ROLE_LABELS = {
  employee: "Employé",
  manager: "Manager",
  owner: "Patron",
  admin: "Admin",
};

/** Accès à l'espace manager. */
export const isLead = (role) => role === "manager" || role === "owner" || role === "admin";

/** Compte entreprise avec accès à l'espace manager. */
export const isCompanyLead = (user) => user?.accountType === "company" && isLead(user?.role);

/** Notes validées d'office : compte solo ou patron. */
export const isSelfValidated = (user) => user?.accountType === "solo" || user?.role === "owner";

/** Le validateur peut-il traiter une note de cet auteur ? */
export function canValidateFor(validatorRole, authorRole) {
  if (validatorRole === "owner" || validatorRole === "admin") return true;
  if (validatorRole === "manager") return authorRole === "employee";
  return false;
}

/**
 * Peut-il marquer cette note remboursée (ou annuler) ?
 * Sa propre note : solo et patron ; celle d'un autre : mêmes règles que la validation.
 */
export function canReimburse(user, exp) {
  if (!user || !exp) return false;
  const authorId = typeof exp.user === "object" && exp.user ? exp.user._id : exp.user;
  if (String(authorId) === String(user._id || user.id)) return isSelfValidated(user);
  return user.accountType === "company" && canValidateFor(user.role, exp.user?.role);
}

export function roleLabel(user) {
  if (user?.accountType === "solo") return "Compte solo";
  if (user?.role === "admin") return "Administrateur";
  return ROLE_LABELS[user?.role] || "Employé";
}
