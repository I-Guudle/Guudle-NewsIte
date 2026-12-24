export function EnquiryForm({
  action,
  submitLabel,
  showPhone = false,
  phoneRequired = false,
  showService = false,
}: {
  action: (formData: FormData) => void | Promise<void>;
  submitLabel: string;
  showPhone?: boolean;
  phoneRequired?: boolean;
  showService?: boolean;
}) {
  return (
    <form action={action} className="card mt-6 space-y-4">
      <label className="block"><span className="label">Name</span><input className="field" name="name" required minLength={2} autoComplete="name" /></label>
      <label className="block"><span className="label">Work email</span><input className="field" type="email" name="email" required autoComplete="email" /></label>
      <label className="block"><span className="label">Company</span><input className="field" name="company" autoComplete="organization" /></label>
      {showPhone ? (
        <label className="block">
          <span className="label">Phone</span>
          <input className="field" name="phone" type="tel" autoComplete="tel" required={phoneRequired} minLength={phoneRequired ? 6 : undefined} />
        </label>
      ) : null}
      {showService ? (
        <label className="block">
          <span className="label">Service</span>
          <input className="field" name="serviceName" required minLength={2} placeholder="Web design, hosting, or another published service" />
        </label>
      ) : null}
      <label className="block"><span className="label">Message</span><textarea className="field min-h-32" name="message" required minLength={10} /></label>
      <button className="btn-primary" type="submit">{submitLabel}</button>
    </form>
  );
}
