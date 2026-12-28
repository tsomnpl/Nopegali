export const STAFF_ROLES = [
  "ADMIN",
  "MANAGER",
  "FLOOR",
  "WAITER",
  "CASHIER",
  "COOK",
  "BAR",
  "STOCK",
  "DRIVER",
] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];
export type Role = StaffRole | "CUSTOMER";

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrateur principal",
  MANAGER: "Gestion",
  FLOOR: "Responsable de salle",
  WAITER: "Serveur",
  CASHIER: "Caissier",
  COOK: "Cuisine",
  BAR: "Boissons",
  STOCK: "Responsable des stocks",
  DRIVER: "Livreur",
  CUSTOMER: "Client",
};

export function isStaff(role: string): role is StaffRole {
  return STAFF_ROLES.includes(role as StaffRole);
}

/** Rôles que l'administrateur attribue à un e-mail. ADMIN reste réservé à ADMIN_EMAILS. */
export const ASSIGNABLE_ROLES = ["COOK", "BAR", "MANAGER", "WAITER", "CASHIER"] as const satisfies readonly StaffRole[];

const MANAGEMENT: StaffRole[] = ["ADMIN", "MANAGER"];

export const STAFF_PAGES: { href: string; label: string; roles: StaffRole[] }[] = [
  { href: "/admin", label: "Tableau de bord", roles: MANAGEMENT },
  { href: "/admin/commandes", label: "Commandes", roles: [...MANAGEMENT, "FLOOR", "WAITER", "CASHIER", "DRIVER"] },
  { href: "/cuisine", label: "Cuisine", roles: [...MANAGEMENT, "COOK"] },
  { href: "/boissons", label: "Boissons", roles: [...MANAGEMENT, "BAR"] },
  { href: "/salle", label: "Salle", roles: [...MANAGEMENT, "FLOOR", "WAITER", "CASHIER"] },
  { href: "/admin/reservations", label: "Réservations", roles: [...MANAGEMENT, "FLOOR", "WAITER"] },
  { href: "/admin/support", label: "Support", roles: MANAGEMENT },
  { href: "/admin/menu", label: "Menu", roles: MANAGEMENT },
  { href: "/admin/tables", label: "Tables / QR", roles: MANAGEMENT },
  { href: "/admin/stocks", label: "Stocks", roles: [...MANAGEMENT, "STOCK"] },
  { href: "/admin/clients", label: "Clients", roles: MANAGEMENT },
  { href: "/admin/contenus", label: "Contenus", roles: MANAGEMENT },
  { href: "/admin/parametres", label: "Paramètres", roles: MANAGEMENT },
  { href: "/admin/analyses", label: "Analyses", roles: MANAGEMENT },
  { href: "/admin/equipe", label: "Équipe", roles: ["ADMIN"] },
];

export function canOpenStaffPage(role: string, href: string) {
  return STAFF_PAGES.some((page) => page.href === href && page.roles.includes(role as StaffRole));
}

export function staffHome(role: string) {
  if (role === "FLOOR" || role === "WAITER" || role === "CASHIER") return "/salle";
  return STAFF_PAGES.find((page) => page.roles.includes(role as StaffRole))?.href ?? "/compte";
}

const ALL_ORDER_STATUSES = ["ACCEPTED", "PREPARING", "READY", "SERVED", "COMPLETED", "CANCELLED"];

export function orderStatusesFor(role: string) {
  if (role === "COOK") return ["ACCEPTED", "PREPARING", "READY", "SERVED", "CANCELLED"];
  return canManageOrders(role) ? ALL_ORDER_STATUSES : [];
}

export function canCollectPayment(role: string) {
  return ["ADMIN", "MANAGER", "CASHIER"].includes(role);
}

export function canManageMenu(role: string) {
  return ["ADMIN", "MANAGER"].includes(role);
}

export function canManageOrders(role: string) {
  return ["ADMIN", "MANAGER", "FLOOR", "WAITER", "CASHIER", "COOK"].includes(role);
}

export function canManageReservations(role: string) {
  return ["ADMIN", "MANAGER", "FLOOR", "WAITER"].includes(role);
}

export function canServeDrinks(role: string) {
  return ["ADMIN", "MANAGER", "BAR"].includes(role);
}

export function canAccessFloor(role: string) {
  return ["ADMIN", "MANAGER", "FLOOR", "WAITER", "CASHIER"].includes(role);
}

export function canManageStock(role: string) {
  return ["ADMIN", "MANAGER", "STOCK"].includes(role);
}

export function canManageContent(role: string) {
  return ["ADMIN", "MANAGER"].includes(role);
}
