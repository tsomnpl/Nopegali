"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { placeOrderAction } from "@/actions/orders";
import { MAX_LINE_QTY, useCart, type CartLine } from "./CartProvider";
import { formatFcfa } from "@/lib/format";
import { cartLineKey, resolveDishPhoto } from "@/lib/menu";

function groupCartLines(items: CartLine[]) {
  const groups = new Map<string, CartLine[]>();
  for (const item of items) {
    const id = item.groupId ?? cartLineKey(item);
    groups.set(id, [...(groups.get(id) ?? []), item]);
  }
  return [...groups.values()];
}

export function CheckoutForm({
  dineInEnabled,
  pickupEnabled,
  deliveryEnabled,
  tables,
}: {
  dineInEnabled: boolean;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  tables: number[];
}) {
  const cart = useCart();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [fulfillment, setFulfillment] = useState(dineInEnabled ? "DINE_IN" : "PICKUP");
  const [chosenTable, setChosenTable] = useState<number | null>(null);
  const selectedTable = chosenTable ?? cart.tableNumber ?? null;
  const [confirmClear, setConfirmClear] = useState(false);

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
      fulfillment,
      paymentMethod: String(formData.get("paymentMethod") ?? "PAY_AT_RESTAURANT"),
      notes: String(formData.get("notes") ?? ""),
      tableNumber: selectedTable ?? undefined,
      tableToken: selectedTable === cart.tableNumber ? cart.tableToken : undefined,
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
      <div className="flex min-h-10 flex-wrap items-center justify-end gap-3">
        {confirmClear ? (
          <>
            <span className="mr-auto text-sm text-chocolate">Vider tout le panier ?</span>
            <button type="button" className="text-link" onClick={() => setConfirmClear(false)}>
              Non, garder
            </button>
            <button type="button" className="btn btn-sm" onClick={cart.clear}>
              Oui, vider
            </button>
          </>
        ) : (
          <button type="button" className="text-link" onClick={() => setConfirmClear(true)}>
            × Vider le panier
          </button>
        )}
      </div>

      <div className="grid gap-3">
        {groupCartLines(cart.items).map((lines) => {
          const paired = lines.length > 1;
          return (
            <div key={cartLineKey(lines[0])} className="cart-group">
              {paired ? (
                <div className="cart-group__head">
                  <span>Assiette composée</span>
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => cart.remove(lines.map(cartLineKey))}
                  >
                    × Annuler l&apos;assiette
                  </button>
                </div>
              ) : null}
              {lines.map((item) => {
                const key = cartLineKey(item);
                const photo = resolveDishPhoto(item);
                return (
                  <div key={key} className="cart-line">
                    {photo ? (
                      <Image
                        src={photo}
                        alt=""
                        width={56}
                        height={56}
                        unoptimized
                        className="h-14 w-14 shrink-0 rounded-full object-contain"
                      />
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-chocolate">{item.name}</p>
                      {item.notes ? <p className="text-xs text-brown">{item.notes}</p> : null}
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                        <div className="qty-stepper" role="group" aria-label={`Quantité pour ${item.name}`}>
                          <button
                            type="button"
                            aria-label={`Diminuer ${item.name}`}
                            disabled={item.quantity <= 1}
                            onClick={() => cart.setQty(key, item.quantity - 1)}
                          >
                            −
                          </button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Augmenter ${item.name}`}
                            disabled={item.quantity >= MAX_LINE_QTY}
                            onClick={() => cart.setQty(key, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                        <span className="text-sm text-muted">{formatFcfa(item.priceCents * item.quantity)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => cart.remove([key])}
                      aria-label={`Retirer ${item.name} du panier`}
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="font-serif text-3xl text-chocolate">Total : {formatFcfa(cart.total)}</p>
        <Link href="/menu" className="text-sm font-medium text-brown underline">
          + Commander encore
        </Link>
      </div>

      <label>
        <span className="label">Nom</span>
        <input className="input" name="guestName" required />
      </label>
      <label>
        <span className="label">Téléphone</span>
        <input className="input" name="guestPhone" required />
      </label>
      <label>
        <span className="label">E-mail (facultatif)</span>
        <input className="input" name="guestEmail" type="email" />
      </label>
      <label>
        <span className="label">Mode de réception</span>
        <select
          className="select"
          name="fulfillment"
          value={fulfillment}
          onChange={(event) => setFulfillment(event.target.value)}
        >
          {dineInEnabled ? <option value="DINE_IN">Sur place</option> : null}
          {pickupEnabled ? <option value="PICKUP">Retrait au restaurant</option> : null}
          {deliveryEnabled ? <option value="DELIVERY">Livraison</option> : null}
          <option value="PREORDER">Précommande</option>
        </select>
      </label>
      {fulfillment === "DINE_IN" ? (
        <fieldset>
          <legend className="label">Choisissez votre table</legend>
          <div className="table-picker">
            {tables.map((number) => (
              <label key={number} className="table-picker__item">
                <input
                  type="radio"
                  name="tableNumber"
                  value={number}
                  required
                  checked={selectedTable === number}
                  onChange={() => setChosenTable(number)}
                  aria-label={`Table ${number}`}
                />
                <span aria-hidden="true">{number}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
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
