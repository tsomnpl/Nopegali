export function formatFcfa(cents: number | null | undefined) {
  if (cents == null) return "Prix à confirmer";
  return `${Math.round(cents / 100).toLocaleString("fr-FR")} FCFA`;
}

export function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function makeCode(prefix: string) {
  const stamp = Date.now().toString().slice(-6);
  const rand = Math.floor(Math.random() * 900 + 100);
  return `${prefix}-${stamp}${rand}`;
}

export function tableRequestLabel(type: string) {
  const labels: Record<string, string> = {
    WAITER: "Appelle un serveur",
    WATER: "Demande de l'eau",
    BILL: "Demande l'addition",
    ASSISTANCE: "Demande de l'aide",
  };
  return labels[type] ?? type;
}

export function fulfillmentLabel(fulfillment: string) {
  const labels: Record<string, string> = {
    DINE_IN: "Sur place",
    PICKUP: "Retrait",
    DELIVERY: "Livraison",
    PREORDER: "Précommande",
  };
  return labels[fulfillment] ?? fulfillment;
}

export function statusLabel(status: string) {
  const labels: Record<string, string> = {
    PENDING: "En attente",
    CONFIRMED: "Confirmée",
    REFUSED: "Refusée",
    CANCELLED: "Annulée",
    SEATED: "Installée",
    NO_SHOW: "Absence",
    ACCEPTED: "Acceptée",
    PREPARING: "En préparation",
    READY: "Prête",
    SERVED: "Servie",
    COMPLETED: "Terminée",
    UNPAID: "Non payée",
    PAID: "Payée",
    FAILED: "Échouée",
    NEW: "Nouveau",
    DONE: "Traité",
    OPEN: "Ouverte",
    FREE: "Libre",
    OCCUPIED: "Occupée",
    RESERVED: "Réservée",
  };
  return labels[status] ?? status;
}
