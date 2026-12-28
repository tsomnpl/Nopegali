const STEPS = ["Reçue", "En préparation", "Prête", "Servie"];
const STEP_OF: Record<string, number> = { PENDING: 0, ACCEPTED: 1, PREPARING: 1, READY: 2, SERVED: 3, COMPLETED: 3 };

export function OrderProgress({ status }: { status: string }) {
  const current = STEP_OF[status];
  if (current === undefined) return null;
  return (
    <ol className="order-progress">
      {STEPS.map((step, index) => (
        <li
          key={step}
          className={index <= current ? "is-done" : ""}
          aria-current={index === current ? "step" : undefined}
        >
          {step}
        </li>
      ))}
    </ol>
  );
}
