import { confirmEmailAddress } from "@/features/authentication/actions";
import { Alerts } from "@/components/ui";
import { readAlerts } from "@/lib/utilities/page";

export const metadata = { title: "Verify email" };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const alerts = await readAlerts(Promise.resolve(params));
  const token = typeof params.token === "string" ? params.token : "";
  const next = typeof params.next === "string" && /^\/portal\/applications\/[a-z0-9-]+$/.test(params.next) ? params.next : "";
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-extrabold text-navy">Verify email</h1>
      <p className="mt-2 text-sm text-slate-600">Confirming the address marks the account verified. Sign-in is not blocked while the address is unverified. No email is sent until SMTP_HOST and SMTP_FROM are set.</p>
      <Alerts {...alerts} />
      {token ? (
        <form action={confirmEmailAddress} className="card space-y-4">
          <input type="hidden" name="token" value={token} />
          {next ? <input type="hidden" name="next" value={next} /> : null}
          <button className="btn-navy w-full" type="submit">Confirm email address</button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-slate-600">Open the verification link from registration, or request a new one from portal settings.</p>
      )}
    </div>
  );
}
