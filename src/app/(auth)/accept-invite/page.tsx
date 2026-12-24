import { acceptInvite } from "@/features/authentication/actions";
import { Alerts } from "@/components/ui";
import { readAlerts } from "@/lib/utilities/page";

export const metadata = { title: "Accept invitation" };

export default async function AcceptInvitePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const alerts = await readAlerts(Promise.resolve(query));
  const token = typeof query.token === "string" ? query.token : "";
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-extrabold text-navy">Accept invitation</h1>
      <p className="mt-2 text-sm text-slate-600">Choose a password for this invitation. The role was chosen by the person who invited you.</p>
      <Alerts {...alerts} />
      <form action={acceptInvite} className="card mt-6 space-y-4">
        <input type="hidden" name="token" value={token} />
        <label className="block"><span className="label">Password</span><input className="field" type="password" name="password" minLength={10} required autoComplete="new-password" /></label>
        <button className="btn-navy w-full" type="submit">Create account</button>
      </form>
    </div>
  );
}
