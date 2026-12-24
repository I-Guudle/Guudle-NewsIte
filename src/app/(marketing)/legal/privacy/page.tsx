export const metadata = { title: "Privacy Policy", description: "What the GUUDLE platform stores about accounts, enquiries, and billing." };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 text-slate-700">
      <h1 className="text-3xl font-extrabold text-navy">Privacy Policy</h1>
      <p className="mt-4">This page describes the data the GUUDLE platform itself stores. The classic marketing site still has its own contact flow.</p>
      <h2 className="mt-8 text-xl font-bold text-navy">Accounts</h2>
      <p className="mt-2">Registration stores your name, email, password hash, company, and optional phone number. Sessions use an httpOnly cookie. Email verification and password reset tokens are stored as hashes, not as the raw link.</p>
      <h2 className="mt-8 text-xl font-bold text-navy">Enquiries</h2>
      <p className="mt-2">Contact, quote, and consultation forms store the name, email, company, phone, service name, and message you submit, with the form type.</p>
      <h2 className="mt-8 text-xl font-bold text-navy">Workspaces</h2>
      <p className="mt-2">Signed-in workspaces store projects, tasks, invoices, payments, subscriptions, contracts, support messages, and document metadata. Uploaded files stay on private disk, not inside the database.</p>
      <h2 className="mt-8 text-xl font-bold text-navy">Payments</h2>
      <p className="mt-2">Card details are not stored here. Stripe receives them only after Stripe test keys are configured. Until then, checkout is unavailable and the product says so.</p>
    </div>
  );
}
