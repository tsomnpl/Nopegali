export const STAFF_ROLES = [
  "ADMIN",
  "MANAGER",
  "FLOOR",
  "WAITER",
  "CASHIER",
  "COOK",
  "STOCK",
  "DRIVER",
] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];
export type Role = StaffRole | "CUSTOMER";

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrateur principal",
  MANAGER: "Gérant",
  FLOOR: "Responsable de salle",
  WAITER: "Serveur",
  CASHIER: "Caissier",
  COOK: "Cuisinier",
  STOCK: "Responsable des stocks",
  DRIVER: "Livreur",
  CUSTOMER: "Client",
};

export function isStaff(role: string): role is StaffRole {
  return STAFF_ROLES.includes(role as StaffRole);
}

export function canAccessAdmin(role: string) {
  return ["ADMIN", "MANAGER"].includes(role);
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

export function canAccessKitchen(role: string) {
  return ["ADMIN", "MANAGER", "COOK"].includes(role);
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
