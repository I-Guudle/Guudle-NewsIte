import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { listServiceOfferings } from "@/features/products/queries";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function PortalServicesPage() {
  const user = await requireUser(["CLIENT"]);
  const [services, products, engagements] = await Promise.all([
    listServiceOfferings(),
    db.product.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    db.serviceEngagement.findMany({ where: { organizationId: user.organizationId }, include: { serviceOffering: { select: { name: true } } }, orderBy: { startedOn: "desc" } }),
  ]);
  return (
    <div>
      <PageTitle title="Products and Services" text="Published catalogue items and the services already started for this organization." />
      <section>
        <h2 className="font-bold">Your services</h2>
        <ul className="mt-2 space-y-2 text-sm">{engagements.map((item) => <li key={item.id} className="card">{item.serviceOffering.name} · {item.status}</li>)}{engagements.length === 0 ? <li>No service has been started for this organization.</li> : null}</ul>
      </section>
      <section className="mt-6">
        <h2 className="font-bold">Products</h2>
        <ul className="mt-2 space-y-2">{products.map((product) => <li key={product.id} className="card"><strong>{product.name}</strong><p className="mt-1 text-sm text-slate-600">{product.description}</p><p className="mt-2 text-sm font-semibold">{formatMoney(moneyToCents(product.price.toString()))}</p></li>)}</ul>
      </section>
      <section className="mt-6">
        <h2 className="mb-2 font-bold">Service catalogue</h2>
      <ul className="space-y-2">
        {services.filter((service) => service.active).map((service) => (
          <li key={service.id} className="card">
            <strong>{service.name}</strong>
            <p className="mt-1 text-sm text-slate-600">{service.description}</p>
            <p className="mt-2 text-sm font-semibold">{service.monthlyPrice ? `${formatMoney(moneyToCents(service.monthlyPrice.toString()))} / month` : "Price on request"}</p>
          </li>
        ))}
        {services.length === 0 ? <p className="text-sm text-slate-500">No catalog services are published yet.</p> : null}
      </ul>
      </section>
      <Link className="btn-navy mt-6" href="/services">Browse public services</Link>
    </div>
  );
}
