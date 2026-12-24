import Link from "next/link";
import { requestPasswordReset } from "@/features/authentication/actions";
import { Alerts } from "@/components/ui";
import { readAlerts } from "@/lib/utilities/page";

export const metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const alerts = await readAlerts(Promise.resolve(params));
  const dev = typeof params.dev === "string" ? params.dev : "";
  const showDev = process.env.NODE_ENV !== "production" && dev.startsWith("/reset-password?token=");
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-extrabold text-navy">Forgot password</h1>
      <p className="mt-2 text-sm text-slate-600">If the account exists, a reset token is created. Email is sent only when SMTP_HOST and SMTP_FROM are set.</p>
      <Alerts {...alerts} />
      {showDev ? <p className="mb-4 text-sm"><Link className="font-semibold text-aqua" href={dev}>Open the development reset link</Link></p> : null}
      <form action={requestPasswordReset} className="card space-y-4">
        <label className="block"><span className="label">Work email</span><input className="field" type="email" name="email" required autoComplete="username" /></label>
        <button className="btn-navy w-full" type="submit">Create reset link</button>
      </form>
      <p className="mt-4 text-sm"><Link className="font-semibold text-aqua" href="/login">Back to sign in</Link></p>
    </div>
  );
}
