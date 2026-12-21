export function DemoBanner({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;
  return (
    <div className="demo-banner">
      Mode démonstration : prix, horaires, téléphones et carte ne sont pas encore validés par le restaurant.
    </div>
  );
}
