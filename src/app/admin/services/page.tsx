import { createServiceAction } from "@/features/clients/admin-actions";
import { listServiceOfferings } from "@/features/products/queries";
import { Alerts, PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { moneyToCents } from "@/lib/permissions";
import { formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const alerts = await readAlerts(searchParams);
  const services = await listServiceOfferings();
  return (
    <div>
      <PageTitle title="Services" text="Service offerings the company sells. These are separate from public marketing pages and subscription plans." />
      <Alerts {...alerts} />
      <form action={createServiceAction} className="card mb-6 max-w-xl space-y-3">
        <label><span className="label">Name</span><input className="field" name="name" required /></label>
        <label><span className="label">Reference code</span><input className="field" name="code" /></label>
        <label><span className="label">Category</span><select className="field" name="category">{["Web Design and Development", "Mobile App Development", "Custom Software Development", "CRM and Project Management SaaS", "Digital Marketing", "Search Engine Optimization", "E-Commerce Development", "Hosting and Cloud Solutions", "Domain and Email Services", "Data Solutions", "Network Solutions", "AI Applications", "Maintenance and Support Contracts"].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label><span className="label">Pricing model</span><select className="field" name="pricingModel"><option value="RECURRING">Recurring</option><option value="ONE_TIME">One-time</option></select></label>
        <label><span className="label">Description</span><textarea className="field" name="description" required /></label>
        <label><span className="label">Recurring price</span><input className="field" name="monthlyPrice" placeholder="2500.00" /></label>
        <label><span className="label">Setup fee</span><input className="field" name="setupFee" /></label>
        <label><span className="label">Delivery requirements</span><textarea className="field" name="deliveryNotes" /></label>
        <label><span className="label">Contract terms</span><textarea className="field" name="contractTerms" /></label>
        <button className="btn-primary" type="submit">Add service</button>
      </form>
      <ul className="space-y-2 text-sm">
        {services.map((service) => <li key={service.id} className="card">{service.name} · {service.monthlyPrice ? formatMoney(moneyToCents(service.monthlyPrice.toString())) : "Custom"}</li>)}
      </ul>
    </div>
  );
}
