import { createProductAction } from "@/features/clients/admin-actions";
import { listProducts } from "@/features/products/queries";
import { Alerts, PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { moneyToCents } from "@/lib/permissions";
import { formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const alerts = await readAlerts(searchParams);
  const products = await listProducts();
  return (
    <div>
      <PageTitle title="Products" text="Products with a SKU and a one-time price." />
      <Alerts {...alerts} />
      <form action={createProductAction} className="card mb-6 max-w-xl space-y-3">
        <label><span className="label">Name</span><input className="field" name="name" required /></label>
        <label><span className="label">SKU</span><input className="field" name="sku" required /></label>
        <label><span className="label">Description</span><textarea className="field" name="description" required /></label>
        <label><span className="label">Price</span><input className="field" name="price" required /></label>
        <button className="btn-primary" type="submit">Add product</button>
      </form>
      <ul className="space-y-2 text-sm">
        {products.map((product) => <li key={product.id} className="card">{product.sku} · {product.name} · {formatMoney(moneyToCents(product.price.toString()))}</li>)}
      </ul>
    </div>
  );
}
