import { completeMfaSignIn } from "@/features/authentication/actions";
import { Alerts } from "@/components/ui";
import { readAlerts } from "@/lib/utilities/page";

export const metadata = { title: "Authenticator code" };

export default async function MfaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const alerts = await readAlerts(Promise.resolve(query));
  const challenge = typeof query.challenge === "string" ? query.challenge : "";
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-extrabold text-navy">Authenticator code</h1>
      <p className="mt-2 text-sm text-slate-600">Enter the 6-digit code from your authenticator app. This step is required only when MFA is turned on.</p>
      <Alerts {...alerts} />
      <form action={completeMfaSignIn} className="card mt-6 space-y-4">
        <input type="hidden" name="challenge" value={challenge} />
        <label className="block"><span className="label">Code</span><input className="field" name="code" inputMode="numeric" autoComplete="one-time-code" required /></label>
        <button className="btn-navy w-full" type="submit">Continue</button>
      </form>
    </div>
  );
}
