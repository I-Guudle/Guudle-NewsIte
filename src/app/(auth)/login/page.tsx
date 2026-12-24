import Link from "next/link";
import { signIn } from "@/features/authentication/actions";
import { Alerts } from "@/components/ui";
import { demoReturnPath } from "@/lib/catalog/demo-registry";
import { readAlerts } from "@/lib/utilities/page";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const alerts = await readAlerts(Promise.resolve(params));
  const next = typeof params.next === "string" ? demoReturnPath(params.next) : null;
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-extrabold text-navy">Sign in</h1>
      <p className="mt-2 text-sm text-slate-600">Super admins and staff enter the internal workspace. Client users enter their own portal.</p>
      <Alerts {...alerts} />
      <form action={signIn} className="card mt-6 space-y-4">
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <label className="block"><span className="label">Work email</span><input className="field" type="email" name="email" required autoComplete="username" /></label>
        <label className="block"><span className="label">Password</span><input className="field" type="password" name="password" required autoComplete="current-password" /></label>
        <button className="btn-navy w-full" type="submit">Continue</button>
      </form>
      {process.env.NODE_ENV !== "production" ? (
        <p className="mt-4 text-xs text-slate-500">
          Development seed accounts are admin@guudle.example and amira@northline.example. Passwords live in `.env` as SEED_ADMIN_PASSWORD and SEED_CLIENT_PASSWORD.
        </p>
      ) : null}
      <p className="mt-4 text-sm"><Link className="font-semibold text-aqua" href="/forgot-password">Forgot password</Link></p>
      <p className="mt-2 text-sm">No workspace yet? <Link className="font-semibold text-aqua" href="/register">Create an account</Link></p>
    </div>
  );
}
