import { db } from "../../../lib/db";
import { TODAY, transition } from "../../../lib/rules";

export async function POST(req: Request) {
  const f = await req.formData();
  const get = (k: string) => String(f.get(k) ?? "").trim();
  const reference = get("reference"), by = get("by"), action = get("action");
  try {
    if (!by) throw new Error("Your name is required");
    await db.$transaction(async (tx) => {
      const o = await tx.order.findUnique({ where: { reference } });
      if (!o) throw new Error("Order not found");
      // the page sends the stage it showed, so a double click cannot move twice
      if (get("from") !== o.stage) throw new Error("Order changed, please reload");
      const next = transition(o, action, get("reason"));
      await tx.order.update({ where: { reference }, data: { ...next, stageSince: TODAY } });
      const why = next.holdReason ? ` (${next.holdReason})` : "";
      await tx.history.create({ data: { reference, by, change: `${o.stage} -> ${next.stage}${why}` } });
    });
  } catch (e) {
    return new Response((e as Error).message + ". Press Back and try again.", { status: 400 });
  }
  return Response.redirect(new URL("/", req.url), 303);
}
