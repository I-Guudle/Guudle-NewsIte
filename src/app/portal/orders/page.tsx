import { orderAction } from "@/features/portal/actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const [orders, products] = await Promise.all([
    db.clientOrder.findMany({ where: { organizationId: user.organizationId }, orderBy: { createdAt: "desc" } }),
    db.product.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageTitle title="Orders" text="An order request uses the catalogue price. It is not a payment until GUUDLE issues an invoice." />
      <Alerts {...alerts} />
      <form action={orderAction} className="card mb-6 flex flex-wrap items-end gap-3">
        <label><span className="label">Product</span>
          <select className="field" name="productId" required>
            <option value="">Select a product</option>
            {products.map((product) => <option key={product.id} value={product.id}>{product.name} · {formatMoney(moneyToCents(product.price.toString()))}</option>)}
          </select>
        </label>
        <label><span className="label">Quantity</span><input className="field" name="quantity" type="number" min={1} max={99} defaultValue={1} required /></label>
        <button className="btn-primary" type="submit">Request order</button>
      </form>
      <ul className="space-y-2 text-sm">
        {orders.map((order) => <li key={order.id} className="card flex items-center justify-between"><span>{order.title} × {order.quantity}<br /><span className="text-slate-500">{formatDate(order.createdAt)} · {formatMoney(moneyToCents(order.total.toString()))}</span></span><StatusPill value={order.status} /></li>)}
        {orders.length === 0 ? <li>No orders for this organization.</li> : null}
      </ul>
    </div>
  );
}
