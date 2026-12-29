import { db } from "../lib/db";
import { STAGES, TODAY, dueDate, flag, top10 } from "../lib/rules";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams;
  const all = await db.order.findMany({ include: { history: true }, orderBy: { reference: "asc" } });
  const list = q.view === "top"
    ? top10(all)
    : all.filter((o) => (!q.stage || o.stage === q.stage) && (!q.flag || flag(o) === q.flag));
  return (
    <main>
      <h1>PaperTrail orders</h1>
      <p>Today: {TODAY} · <a href="/">All</a> · <a href="/?view=top">Today’s top 10</a> · <a href="/status">Customer page</a></p>
      <form>
        <select name="stage" defaultValue={q.stage ?? ""}>
          <option value="">Any stage</option>
          {[...STAGES, "ON_HOLD"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select name="flag" defaultValue={q.flag ?? ""}>
          <option value="">Late or not</option>
          <option>LATE</option>
          <option>AT_RISK</option>
        </select>
        <button>Filter</button>
      </form>
      {list.map((o) => (
        <section key={o.reference}>
          <b>{o.reference}</b> {o.customerName} · {o.service} · {o.stage}
          <div>Due {dueDate(o)} · Needed by {o.neededBy ?? "not given"} · <b className={flag(o)}>{flag(o)}</b></div>
          {o.stage === "ON_HOLD" && <div>Hold: {o.holdReason ?? "no reason recorded in imported data"}</div>}
          {all.some((x) => x.reference !== o.reference && x.email === o.email && x.service === o.service) &&
            <div>Check: possible duplicate order</div>}
          {o.stage !== "DELIVERED" && (
            <form method="post" action="/api/orders">
              <input type="hidden" name="reference" value={o.reference} />
              <input type="hidden" name="from" value={o.stage} />
              <input name="by" placeholder="Your name" required />
              {o.stage === "ON_HOLD" ? <button name="action" value="resume">Take off hold</button> : <>
                <button name="action" value="advance">Next stage</button>
                <input name="reason" placeholder="Hold reason" />
                <button name="action" value="hold">Put on hold</button>
              </>}
            </form>
          )}
          {o.history.map((h) => <small key={h.id}>{h.at.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} · {h.by}: {h.change}</small>)}
        </section>
      ))}
    </main>
  );
}
