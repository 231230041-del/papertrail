import { db } from "../../../lib/db";
import { TODAY, dueDate } from "../../../lib/rules";

const WORDS: Record<string, string> = {
  RECEIVED: "We have received your order.",
  DOCS_CHECKED: "We have checked your documents.",
  SUBMITTED: "Your application has been submitted.",
  ISSUED: "Your document has been issued and will be delivered next.",
  DELIVERED: "Your document has been delivered.",
  ON_HOLD: "Your order is paused. Please contact our team.",
};

export async function POST(req: Request) {
  const { reference, email } = await req.json();
  const o = await db.order.findUnique({ where: { reference: String(reference).trim().toUpperCase() } });
  if (!o || o.email !== String(email).trim().toLowerCase())
    return Response.json({ message: "We could not find an order with those details." });
  let message = WORDS[o.stage];
  if (!["DELIVERED", "ON_HOLD"].includes(o.stage))
    message += dueDate(o) < TODAY ? " It is taking longer than planned." : ` Target date: ${dueDate(o)}.`;
  return Response.json({ message });
}
