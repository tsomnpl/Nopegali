"use client";

import Image from "next/image";
import Link from "next/link";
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
      fulfillment: String(formData.get("fulfillment") ?? "DINE_IN"),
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
    return (
      <div className="grid gap-4">
        <p className="text-muted">Votre panier est vide pour le moment.</p>
        <div>
          <Link href="/menu" className="btn btn-outline-dark">
            Parcourir la carte
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={onSubmit} className="grid gap-4">
      <div className="grid divide-y divide-line">
        {cart.items.map((item) => (
          <div key={cartLineKey(item)} className="flex items-center justify-between gap-3 py-3.5">
            <div className="flex min-w-0 items-center gap-3">
              {item.photoUrl ? (
                <Image
                  src={item.photoUrl}
                  alt={item.name}
                  width={56}
                  height={56}
                  unoptimized
                  className="h-14 w-14 shrink-0 rounded-full object-contain"
                />
              ) : null}
              <div className="min-w-0">
                <p className="font-medium text-chocolate">{item.name}</p>
                <p className="text-sm text-muted">{formatFcfa(item.priceCents)}</p>
                {item.notes ? <p className="text-xs text-brown">{item.notes}</p> : null}
              </div>
            </div>
            <input
              className="input cart-qty"
              type="number"
              min={0}
              aria-label={`Quantité pour ${item.name}`}
              value={item.quantity}
              onChange={(e) => cart.setQty(cartLineKey(item), Number(e.target.value))}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="font-serif text-3xl text-chocolate">Total : {formatFcfa(cart.total)}</p>
        <Link href="/menu" className="text-sm font-medium text-brown underline">
          + Commander encore
        </Link>
      </div>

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
        <select className="select" name="fulfillment" defaultValue={dineInEnabled ? "DINE_IN" : "PICKUP"}>
          {dineInEnabled ? <option value="DINE_IN">Sur place</option> : null}
          {pickupEnabled ? <option value="PICKUP">Retrait au restaurant</option> : null}
          {deliveryEnabled ? <option value="DELIVERY">Livraison</option> : null}
          <option value="PREORDER">Précommande</option>
        </select>
      </label>
      <label>
        <span className="label">Moyen de paiement</span>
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
      <button className="btn btn-gold" disabled={pending} type="submit">
        {pending ? "Envoi..." : "Valider la commande"}
      </button>
    </form>
  );
}
