import { PrismaClient } from "@prisma/client";
import orders from "../orders.json";

const db = new PrismaClient();
async function main() {
  if (await db.order.count()) return; // never overwrite existing changes
  for (const o of orders)
    await db.order.create({ data: { ...o, email: o.email.trim().toLowerCase() } });
}
main().finally(() => db.$disconnect());
