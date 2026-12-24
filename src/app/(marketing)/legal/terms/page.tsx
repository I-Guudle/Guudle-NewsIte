export const metadata = { title: "Terms and Conditions", description: "Terms for using the GUUDLE client platform and public enquiry forms." };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 text-slate-700">
      <h1 className="text-3xl font-extrabold text-navy">Terms and Conditions</h1>
      <p className="mt-4">These terms cover the GUUDLE platform: the public enquiry forms, client registration, and the signed-in workspaces.</p>
      <h2 className="mt-8 text-xl font-bold text-navy">Accounts</h2>
      <p className="mt-2">You are responsible for the password on your account. A client user can see only the workspace they belong to. Internal staff use a separate administration area.</p>
      <h2 className="mt-8 text-xl font-bold text-navy">Plans and invoices</h2>
      <p className="mt-2">Subscription prices shown on the public pricing page are the plan records in the database. An invoice is marked paid only after a recorded payment, or after a verified Stripe webhook when Stripe is configured.</p>
      <h2 className="mt-8 text-xl font-bold text-navy">Enquiries</h2>
      <p className="mt-2">Sending a quote or consultation request does not create a contract. GUUDLE will reply using the contact details you provide.</p>
      <p className="mt-6 text-sm text-slate-500">This is an operating summary for the software. It is not a substitute for a lawyer-reviewed agreement for a specific engagement.</p>
    </div>
  );
}
