export function DemoBanner({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;
  return (
    <div className="demo-banner">
      Horaires, téléphones et correspondance des tarifs avec les portions restent à confirmer par le restaurant.
    </div>
  );
}
