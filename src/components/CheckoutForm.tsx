"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { placeOrderAction } from "@/actions/orders";
import { useCart } from "./CartProvider";
import { formatFcfa } from "@/lib/format";
import { cartLineKey } from "@/lib/menu";

export function CheckoutForm({
  dineInEnabled,
  pickupEnabled,
  deliveryEnabled,
}: {
  dineInEnabled: boolean;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
}) {
  const cart = useCart();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    setError(null);
    const result = await placeOrderAction({
      items: cart.items.map((item) => ({
        dishId: item.dishId,
        variantId: item.variantId,
        quantity: item.quantity,
        notes: item.notes,
      })),
      guestName: String(formData.get("guestName") ?? ""),
      guestPhone: String(formData.get("guestPhone") ?? ""),
      guestEmail: String(formData.get("guestEmail") ?? ""),
      fulfillment: String(formData.get("fulfillment") ?? "PICKUP"),
      paymentMethod: String(formData.get("paymentMethod") ?? "PAY_AT_RESTAURANT"),
      notes: String(formData.get("notes") ?? ""),
      tableToken: cart.tableToken,
      promoCode: String(formData.get("promoCode") ?? ""),
    });
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    cart.clear();
    router.push(`/commande/${result.orderId}`);
  }

  if (!cart.ready) {
    return <p>Chargement du panier...</p>;
  }

  if (!cart.items.length) {
    return <p>Votre panier est vide.</p>;
  }

  return (
    <form action={onSubmit} className="grid gap-4">
      {cart.items.map((item) => (
        <div key={cartLineKey(item)} className="flex items-center justify-between gap-3 border-b border-line py-3">
          <div>
            <p>{item.name}</p>
            <p className="text-sm text-muted">{formatFcfa(item.priceCents)}</p>
          </div>
          <input
            className="input cart-qty"
            type="number"
            min={0}
            value={item.quantity}
            onChange={(e) => cart.setQty(cartLineKey(item), Number(e.target.value))}
          />
        </div>
      ))}
      <p className="text-lg">Total : {formatFcfa(cart.total)}</p>
      {cart.tableToken ? <p className="text-sm text-muted">Commande liée à une table via QR Code.</p> : null}
      <label>
        <span className="label">Nom</span>
        <input className="input" name="guestName" required />
      </label>
      <label>
        <span className="label">Téléphone</span>
        <input className="input" name="guestPhone" required />
      </label>
      <label>
        <span className="label">E-mail</span>
        <input className="input" name="guestEmail" type="email" />
      </label>
      <label>
        <span className="label">Mode de réception</span>
        <select className="select" name="fulfillment" defaultValue={cart.tableToken ? "DINE_IN" : "PICKUP"}>
          {dineInEnabled ? <option value="DINE_IN">Sur place</option> : null}
          {pickupEnabled ? <option value="PICKUP">Retrait</option> : null}
          {deliveryEnabled ? <option value="DELIVERY">Livraison</option> : null}
          <option value="PREORDER">Précommande</option>
        </select>
      </label>
      <label>
        <span className="label">Paiement</span>
        <select className="select" name="paymentMethod" defaultValue="PAY_AT_RESTAURANT">
          <option value="PAY_AT_RESTAURANT">Payer au restaurant</option>
          <option value="CASH_ON_DELIVERY">Paiement à la livraison (si activé plus tard)</option>
          <option value="TMONEY">TMoney — indisponible sans compte marchand</option>
          <option value="FLOOZ">Flooz — indisponible sans compte marchand</option>
        </select>
      </label>
      <label>
        <span className="label">Code promo</span>
        <input className="input" name="promoCode" />
      </label>
      <label>
        <span className="label">Instructions</span>
        <textarea className="textarea" name="notes" />
      </label>
      {error ? <p className="text-brown">{error}</p> : null}
      <button className="btn" disabled={pending} type="submit">
        {pending ? "Envoi..." : "Valider la commande"}
      </button>
    </form>
  );
}
