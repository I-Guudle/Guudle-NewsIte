export function RequestForm({ action, categories, saas = false }: { action: (formData: FormData) => void; categories: string[]; saas?: boolean }) {
  return (
    <form action={action} className="card mt-6 grid gap-3">
      <label><span className="label">Project title</span><input className="field" name="title" required minLength={3} /></label>
      <label><span className="label">Business name</span><input className="field" name="companyName" required /></label>
      <div className="grid gap-3 md:grid-cols-2">
        <label><span className="label">Contact name</span><input className="field" name="contactName" required /></label>
        <label><span className="label">Email</span><input className="field" type="email" name="email" required /></label>
        <label><span className="label">Phone</span><input className="field" name="phone" /></label>
        <label><span className="label">Industry</span><input className="field" name="industry" /></label>
      </div>
      <label><span className="label">Category</span>
        <select className="field" name="category"><option value="">Select</option>{categories.map((item) => <option key={item}>{item}</option>)}</select>
      </label>
      <label><span className="label">{saas ? "Business problem and objectives" : "Requirements"}</span><textarea className="field min-h-28" name="summary" required minLength={10} /></label>
      <label><span className="label">{saas ? "Modules, users, tenants, integrations, reporting, security, and hosting" : "Technical specifications and requested features"}</span><textarea className="field min-h-28" name="requirements" /></label>
      <div className="grid gap-3 md:grid-cols-2">
        <label><span className="label">Expected timeframe</span><input className="field" name="timeline" /></label>
        <label><span className="label">Budget range</span><input className="field" name="budgetRange" placeholder="Not a quoted price" /></label>
      </div>
      <button className="btn-primary" type="submit">Submit request</button>
    </form>
  );
}
