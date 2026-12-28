"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { formatFcfa } from "@/lib/format";
import { cartLineKey, formatPublishedPrices, resolveDishPhoto } from "@/lib/menu";
import { useCart } from "./CartProvider";

export type OrderableVariant = {
  id: string;
  name: string;
  priceCents: number | null;
};

export type OrderableDish = {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number | null;
  photoUrl: string | null;
  categorySlug: string;
  categoryName: string;
  variants: OrderableVariant[];
};

type PairingModalProps = {
  onClose: () => void;
  primaryDish: OrderableDish;
  initialVariantId: string;
  complementaryDishes: OrderableDish[];
  allowPrimaryTariffChange?: boolean;
};

let selectionCounter = 0;
function makeSelectionGroupId() {
  selectionCounter += 1;
  return `assiette-${Date.now()}-${selectionCounter}`;
}

function pricedVariantsOf(dish: OrderableDish) {
  return dish.variants.filter((v): v is OrderableVariant & { priceCents: number } => v.priceCents != null);
}

function defaultVariantIdOf(dish: OrderableDish) {
  return pricedVariantsOf(dish)[0]?.id ?? "";
}

function resolvePriceCents(dish: OrderableDish, variantId: string) {
  const priced = pricedVariantsOf(dish);
  const found = priced.find((v) => v.id === variantId) ?? priced[0];
  return found?.priceCents ?? dish.priceCents ?? 0;
}

function resolveVariantName(dish: OrderableDish, variantId: string) {
  const priced = pricedVariantsOf(dish);
  const found = priced.find((v) => v.id === variantId) ?? priced[0];
  return found?.name;
}

function PairingOrderModal({
  onClose,
  primaryDish,
  initialVariantId,
  complementaryDishes,
  allowPrimaryTariffChange = false,
}: PairingModalProps) {
  const cart = useCart();
  const router = useRouter();

  const isPrimaryAccompagnement = primaryDish.categorySlug === "accompagnements";
  const primaryVariants = useMemo(() => pricedVariantsOf(primaryDish), [primaryDish]);

  const [primaryVariantId, setPrimaryVariantId] = useState(
    () => initialVariantId || defaultVariantIdOf(primaryDish),
  );
  const canPair = complementaryDishes.length > 0;
  const [wantPairing, setWantPairing] = useState<"yes" | "no" | null>(canPair ? null : "no");
  const [selectedPairId, setSelectedPairId] = useState<string>("");
  const [pairVariantId, setPairVariantId] = useState<string>("");
  const [step, setStep] = useState<"compose" | "added">("compose");
  const [addedSummary, setAddedSummary] = useState<{
    lines: Array<{ name: string; priceCents: number; photoUrl: string | null }>;
    totalCents: number;
    lineKeys: string[];
  } | null>(null);
  const pairingPickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const selectedPairDish = useMemo(
    () => complementaryDishes.find((dish) => dish.id === selectedPairId) ?? null,
    [complementaryDishes, selectedPairId],
  );

  const selectedPairVariants = useMemo(
    () => (selectedPairDish ? pricedVariantsOf(selectedPairDish) : []),
    [selectedPairDish],
  );

  const primaryPrice = resolvePriceCents(primaryDish, primaryVariantId);
  const primaryVarName = resolveVariantName(primaryDish, primaryVariantId);
  const primaryPhoto = resolveDishPhoto(primaryDish);

  const pairPrice = selectedPairDish ? resolvePriceCents(selectedPairDish, pairVariantId) : 0;
  const pairVarName = selectedPairDish ? resolveVariantName(selectedPairDish, pairVariantId) : undefined;
  const pairPhoto = selectedPairDish ? resolveDishPhoto(selectedPairDish) : null;

  const canAdd = wantPairing === "no" || (wantPairing === "yes" && Boolean(selectedPairDish));
  const totalCents = primaryPrice + (wantPairing === "yes" && selectedPairDish ? pairPrice : 0);

  function selectComplementaryDish(dish: OrderableDish) {
    setSelectedPairId(dish.id);
    setPairVariantId(defaultVariantIdOf(dish));
    scrollToPicker();
  }

  function clearPairing() {
    setSelectedPairId("");
    setPairVariantId("");
  }

  function scrollToPicker() {
    requestAnimationFrame(() => {
      pairingPickerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function handleConfirmAdd() {
    if (!canAdd) return;

    const primaryDisplayName = primaryVarName ? `${primaryDish.name} · ${primaryVarName}` : primaryDish.name;

    if (wantPairing === "yes" && selectedPairDish) {
      const pairDisplayName = pairVarName ? `${selectedPairDish.name} · ${pairVarName}` : selectedPairDish.name;
      const groupId = makeSelectionGroupId();
      const lines = [
        {
          dishId: primaryDish.id,
          variantId: primaryVariantId || undefined,
          groupId,
          slug: primaryDish.slug,
          name: primaryDisplayName,
          priceCents: primaryPrice,
          notes: `Associé avec ${selectedPairDish.name}`,
          photoUrl: primaryPhoto,
        },
        {
          dishId: selectedPairDish.id,
          variantId: pairVariantId || undefined,
          groupId,
          slug: selectedPairDish.slug,
          name: pairDisplayName,
          priceCents: pairPrice,
          notes: `Associé avec ${primaryDish.name}`,
          photoUrl: pairPhoto,
        },
      ];
      cart.addMany(lines);
      setAddedSummary({
        lines: [
          { name: primaryDisplayName, priceCents: primaryPrice, photoUrl: primaryPhoto },
          { name: pairDisplayName, priceCents: pairPrice, photoUrl: pairPhoto },
        ],
        totalCents: primaryPrice + pairPrice,
        lineKeys: lines.map(cartLineKey),
      });
    } else {
      const line = {
        dishId: primaryDish.id,
        variantId: primaryVariantId || undefined,
        slug: primaryDish.slug,
        name: primaryDisplayName,
        priceCents: primaryPrice,
        notes: canPair ? (isPrimaryAccompagnement ? "Accompagnement seul" : "Sauce / plat seul") : undefined,
        photoUrl: primaryPhoto,
      };
      cart.add(line);
      setAddedSummary({
        lines: [{ name: primaryDisplayName, priceCents: primaryPrice, photoUrl: primaryPhoto }],
        totalCents: primaryPrice,
        lineKeys: [cartLineKey(line)],
      });
    }
    setStep("added");
  }

  return (
    <div
      className="order-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Commander ${primaryDish.name}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="order-modal">
        <div className="order-modal__header">
          <div className="flex items-center gap-3">
            {primaryPhoto ? (
              <Image
                src={primaryPhoto}
                alt={primaryDish.name}
                width={52}
                height={52}
                unoptimized
                className="h-13 w-13 shrink-0 rounded-full object-contain"
              />
            ) : null}
            <div>
              <p className="kicker">{primaryDish.categoryName}</p>
              <h3 className="font-serif text-3xl leading-none text-chocolate">{primaryDish.name}</h3>
            </div>
          </div>
          <button type="button" className="order-modal__close" onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </div>

        {step === "compose" ? (
          <>
            <div className="order-modal__body">
              {allowPrimaryTariffChange && primaryVariants.length > 1 ? (
                <div className="mb-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                    Choisissez le tarif de {primaryDish.name}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {primaryVariants.map((variant) => (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setPrimaryVariantId(variant.id)}
                        className={`tariff-pill ${primaryVariantId === variant.id ? "is-selected" : ""}`}
                      >
                        {formatFcfa(variant.priceCents)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mb-6 flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3">
                  <span className="text-sm text-muted">Sélection actuelle</span>
                  <strong className="text-base font-semibold text-chocolate">
                    {primaryDish.name} · {formatFcfa(primaryPrice)}
                  </strong>
                </div>
              )}

              {canPair ? (
              <div>
                <p className="font-serif text-2xl text-chocolate">
                  {isPrimaryAccompagnement
                    ? "Souhaitez-vous ajouter une sauce ou un plat ?"
                    : "Souhaitez-vous ajouter un accompagnement ?"}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {isPrimaryAccompagnement
                    ? "Choisissez votre sauce maintenant ou commandez l'accompagnement seul."
                    : "Choisissez La pâte, le Riz ou le Foufou maintenant, ou commandez ce plat seul."}
                </p>

                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setWantPairing("yes");
                      scrollToPicker();
                    }}
                    className={`choice-card ${wantPairing === "yes" ? "is-selected" : ""}`}
                  >
                    <span className="choice-card__title">
                      {isPrimaryAccompagnement ? "Oui, ajouter une sauce / un plat" : "Oui, ajouter un accompagnement"}
                    </span>
                    <span className="choice-card__sub">
                      {isPrimaryAccompagnement
                        ? `Voir nos ${complementaryDishes.length} sauces et plats`
                        : "La pâte, Riz ou Foufou"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWantPairing("no");
                      clearPairing();
                    }}
                    className={`choice-card ${wantPairing === "no" ? "is-selected" : ""}`}
                  >
                    <span className="choice-card__title">
                      {isPrimaryAccompagnement ? "Non, accompagnement seul" : "Non, sauce / plat seul"}
                    </span>
                    <span className="choice-card__sub">
                      Ajouter uniquement {primaryDish.name} ({formatFcfa(primaryPrice)})
                    </span>
                  </button>
                </div>
              </div>
              ) : null}

              {wantPairing === "yes" ? (
                <div ref={pairingPickerRef} className="mt-6 scroll-mt-4">
                  {selectedPairDish ? (
                    <div className="pairing-chosen" data-testid="pairing-chosen">
                      {pairPhoto ? (
                        <Image
                          src={pairPhoto}
                          alt=""
                          width={56}
                          height={56}
                          unoptimized
                          className="pairing-chosen__photo"
                        />
                      ) : null}
                      <p className="pairing-chosen__title">
                        {selectedPairVariants.length > 1
                          ? `${selectedPairDish.name} : choisissez le tarif`
                          : `${selectedPairDish.name} · ${formatFcfa(pairPrice)}`}
                      </p>
                      {selectedPairVariants.length > 1 ? (
                        <div className="pairing-chosen__tariffs">
                          {selectedPairVariants.map((variant) => (
                            <button
                              key={variant.id}
                              type="button"
                              aria-pressed={pairVariantId === variant.id}
                              onClick={() => setPairVariantId(variant.id)}
                              className={`tariff-pill ${pairVariantId === variant.id ? "is-selected" : ""}`}
                            >
                              {formatFcfa(variant.priceCents)}
                            </button>
                          ))}
                        </div>
                      ) : null}
                      <button
                        type="button"
                        className="remove-btn pairing-chosen__remove"
                        onClick={clearPairing}
                        aria-label={`Annuler le choix ${selectedPairDish.name}`}
                      >
                        ×
                      </button>
                    </div>
                  ) : null}
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                    {selectedPairDish
                      ? "Ou changez de choix"
                      : isPrimaryAccompagnement
                        ? "Choisissez votre sauce ou plat"
                        : "Choisissez votre accompagnement"}
                  </p>
                  <div className="pairing-grid mt-3">
                    {complementaryDishes.map((dish) => {
                      const photo = resolveDishPhoto(dish);
                      const active = dish.id === selectedPairId;
                      return (
                        <button
                          key={dish.id}
                          type="button"
                          onClick={() => selectComplementaryDish(dish)}
                          className={`pairing-bowl ${active ? "is-selected" : ""}`}
                        >
                          {photo ? (
                            <span className="pairing-bowl__img-wrap">
                              <Image
                                src={photo}
                                alt={dish.name}
                                width={160}
                                height={160}
                                unoptimized
                                className="pairing-bowl__img"
                              />
                            </span>
                          ) : null}
                          <span className="pairing-bowl__name">{dish.name}</span>
                          <span className="pairing-bowl__price">{formatPublishedPrices(dish)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="order-modal__footer">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-muted">Total sélection</p>
                <p className="font-serif text-3xl leading-none text-chocolate">{formatFcfa(totalCents)}</p>
              </div>
              <div className="flex items-center gap-4">
                <button type="button" className="text-link" onClick={onClose}>
                  Annuler
                </button>
                <button
                  type="button"
                  className="btn btn-gold"
                  disabled={!canAdd}
                  onClick={handleConfirmAdd}
                >
                  Ajouter au panier
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="order-modal__body py-6">
            <div className="mx-auto flex max-w-md flex-col items-center text-center">
              <span className="order-success-badge" aria-hidden="true">
                ✓
              </span>
              <h4 className="font-serif mt-4 text-4xl text-chocolate">Ajouté au panier</h4>
              <p className="mt-2 text-sm text-muted">
                Votre sélection apparaît désormais sur l&apos;icône du panier ({cart.badgeCount}). Souhaitez-vous
                commander encore ou confirmer votre commande ?
              </p>

              {addedSummary ? (
                <div className="mt-5 w-full rounded-2xl border border-line bg-white p-4 text-left">
                  <div className="grid gap-3">
                    {addedSummary.lines.map((line) => (
                      <div key={line.name} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {line.photoUrl ? (
                            <Image
                              src={line.photoUrl}
                              alt={line.name}
                              width={40}
                              height={40}
                              unoptimized
                              className="h-10 w-10 rounded-full object-contain"
                            />
                          ) : null}
                          <span className="text-sm font-medium text-chocolate">{line.name}</span>
                        </div>
                        <span className="text-sm font-semibold text-brown">{formatFcfa(line.priceCents)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                    <span className="text-xs uppercase tracking-[0.14em] text-muted">Sous-total ajouté</span>
                    <strong className="font-serif text-2xl text-chocolate">
                      {formatFcfa(addedSummary.totalCents)}
                    </strong>
                  </div>
                </div>
              ) : null}

              <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
                <button type="button" className="btn btn-outline-dark" onClick={onClose}>
                  Commander encore
                </button>
                <button
                  type="button"
                  className="btn btn-gold"
                  onClick={() => {
                    onClose();
                    router.push("/panier");
                  }}
                >
                  Confirmer ma commande
                </button>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    if (addedSummary) cart.undoAdd(addedSummary.lineKeys);
                    onClose();
                  }}
                >
                  × Annuler cet ajout
                </button>
                <Link href="/menu" className="text-link" onClick={onClose}>
                  Voir toute la carte
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function DishDetailHero({
  dish,
  complementaryDishes,
  portionNote,
}: {
  dish: OrderableDish;
  complementaryDishes: OrderableDish[];
  portionNote: string;
}) {
  const pricedVariants = useMemo(() => pricedVariantsOf(dish), [dish]);
  const [selectedVariantId, setSelectedVariantId] = useState(defaultVariantIdOf(dish));
  const [modalOpen, setModalOpen] = useState(false);

  const selectedPrice = resolvePriceCents(dish, selectedVariantId);
  const photo = resolveDishPhoto(dish);
  const isAccompagnement = dish.categorySlug === "accompagnements";

  return (
    <>
      <div className="dish-detail-hero">
        <div className="reveal">
          <h1 className="display text-5xl md:text-7xl">{dish.name}</h1>
          <p className="mt-4 text-base font-semibold text-chocolate">
            {dish.categoryName} · {formatPublishedPrices(dish)}
          </p>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-muted">
            {dish.description || portionNote}
          </p>

          {pricedVariants.length > 1 ? (
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Choisir un tarif publié
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {pricedVariants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`tariff-pill ${selectedVariantId === variant.id ? "is-selected" : ""}`}
                  >
                    {formatFcfa(variant.priceCents)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn btn-gold"
              onClick={() => setModalOpen(true)}
            >
              {isAccompagnement ? "Commander avec ou sans sauce" : complementaryDishes.length ? "Commander ce plat" : "Commander"}
            </button>
            <Link href="/reservation" className="btn btn-outline-dark">
              Réserver une table
            </Link>
          </div>
        </div>

        <div className="dish-detail-plate">
          {photo ? (
            <div className="dish-detail-plate__frame">
              <Image
                src={photo}
                alt={dish.name}
                width={900}
                height={900}
                unoptimized
                priority
                className="dish-detail-plate__img"
              />
              {selectedPrice > 0 ? (
                <div className="price-badge-circle price-badge-circle--lg" aria-label={`Tarif ${formatFcfa(selectedPrice)}`}>
                  <span>{formatFcfa(selectedPrice)}</span>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {modalOpen ? (
        <PairingOrderModal
          onClose={() => setModalOpen(false)}
          primaryDish={dish}
          initialVariantId={selectedVariantId}
          complementaryDishes={complementaryDishes}
          allowPrimaryTariffChange
        />
      ) : null}
    </>
  );
}

export function QuickOrderButton({
  dish,
  complementaryDishes,
}: {
  dish: OrderableDish;
  complementaryDishes: OrderableDish[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => setOpen(true)}>
        Commander
      </button>
      {open ? (
        <PairingOrderModal
          onClose={() => setOpen(false)}
          primaryDish={dish}
          initialVariantId={defaultVariantIdOf(dish)}
          complementaryDishes={complementaryDishes}
          allowPrimaryTariffChange
        />
      ) : null}
    </>
  );
}
