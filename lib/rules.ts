export const TODAY = "2027-01-11"; // the only place "today" is set
export const TARGET: Record<string, number> = { POLICE_CERT: 10, APOSTILLE: 7, FINGERPRINT: 3 };
export const STAGES = ["RECEIVED", "DOCS_CHECKED", "SUBMITTED", "ISSUED", "DELIVERED"];

export function addWorkingDays(date: string, days: number): string {
  const d = new Date(date + "T00:00:00Z");
  while (days > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) days--;
  }
  return d.toISOString().slice(0, 10);
}

export type State = { stage: string; heldFrom: string | null; holdReason: string | null };
type Order = State & { service: string; receivedOn: string; neededBy: string | null };

export const dueDate = (o: Order) => addWorkingDays(o.receivedOn, TARGET[o.service]);

export function flag(o: Order, today = TODAY) {
  if (o.stage === "DELIVERED") return "OK";
  const due = dueDate(o);
  if (due < today) return "LATE";
  return due <= addWorkingDays(today, 2) ? "AT_RISK" : "OK";
}

export function transition(o: State, action: string, reason = ""): State {
  if (action === "advance") {
    const i = STAGES.indexOf(o.stage);
    if (i < 0 || i === STAGES.length - 1) throw new Error("This order cannot move forward");
    return { stage: STAGES[i + 1], heldFrom: null, holdReason: null };
  }
  if (action === "hold") {
    if (o.stage === "DELIVERED" || o.stage === "ON_HOLD") throw new Error("This order cannot be held");
    if (!reason.trim()) throw new Error("A reason is required");
    return { stage: "ON_HOLD", heldFrom: o.stage, holdReason: reason.trim() };
  }
  if (action === "resume") {
    if (o.stage !== "ON_HOLD" || !o.heldFrom) throw new Error("This order is not on hold");
    return { stage: o.heldFrom, heldFrom: null, holdReason: null };
  }
  throw new Error("Unknown action");
}

// Earliest deadline first (ours or the customer's), then most stages left.
export const deadline = (o: Order) =>
  o.neededBy && o.neededBy < dueDate(o) ? o.neededBy : dueDate(o);
const left = (o: Order) => STAGES.length - 1 - STAGES.indexOf(o.heldFrom ?? o.stage);
export const top10 = <T extends Order>(orders: T[]) =>
  orders
    .filter((o) => o.stage !== "DELIVERED")
    .sort((a, b) => deadline(a).localeCompare(deadline(b)) || left(b) - left(a))
    .slice(0, 10);
