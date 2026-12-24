import { completePasswordReset } from "@/features/authentication/actions";
import { Alerts } from "@/components/ui";
import { readAlerts } from "@/lib/utilities/page";

export const metadata = { title: "Reset password" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const alerts = await readAlerts(Promise.resolve(params));
  const token = typeof params.token === "string" ? params.token : "";
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-extrabold text-navy">Reset password</h1>
      <Alerts {...alerts} />
      {token ? (
        <form action={completePasswordReset} className="card space-y-4">
          <input type="hidden" name="token" value={token} />
          <label className="block"><span className="label">New password</span><input className="field" type="password" name="password" required minLength={10} autoComplete="new-password" /></label>
          <button className="btn-navy w-full" type="submit">Update password</button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-slate-600">This page needs a reset token. Request one from the forgot-password page.</p>
      )}
    </div>
  );
}
