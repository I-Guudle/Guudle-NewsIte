"use server";

import { redirect } from "next/navigation";
import { authenticate, beginSession, clearSessionCookie, clientIp } from "@/lib/auth";
import { issueAuthToken } from "@/server/repositories/tokens";
import { hitLimit } from "@/lib/security/rate-limit";
import { safeMessage } from "@/lib/utilities/format";
import { registerClient } from "@/server/services/accounts";
import { confirmEmail, issueEmailVerification, issuePasswordReset, mailNotice, resetPassword } from "@/server/services/identity";
import { beginMfa, confirmMfa, disableMfa, userIdForMfaChallenge } from "@/server/services/mfa";
import { revokeOtherSessions } from "@/lib/auth";
import { acceptInvitation } from "@/server/services/accounts";
import { demoReturnPath } from "@/lib/catalog/demo-registry";
import { field, firstError, forgotSchema, loginSchema, registerSchema, resetSchema, verifySchema } from "@/lib/validation";

export async function signIn(formData: FormData) {
  const parsed = loginSchema.safeParse({ email: field(formData, "email"), password: field(formData, "password") });
  if (!parsed.success) redirect(`/login?error=${encodeURIComponent(firstError(parsed.error))}`);
  let destination = "/admin/dashboard";
  let challenge = "";
  const demoReturn = demoReturnPath(field(formData, "next"));
  try {
    const user = await authenticate(parsed.data.email, parsed.data.password);
    if (user.mfaFactor?.confirmed) {
      challenge = await issueAuthToken(user.id, "MFA_CHALLENGE", 0.25);
    } else {
      await beginSession(user.id);
      destination = demoReturn ?? (user.role === "CLIENT" ? "/portal/dashboard" : "/admin/dashboard");
    }
  } catch (error) {
    redirect(`/login?error=${encodeURIComponent(safeMessage(error))}`);
  }
  if (challenge) redirect(`/login/mfa?challenge=${encodeURIComponent(challenge)}`);
  redirect(destination);
}

export async function registerAccount(formData: FormData) {
  const ip = await clientIp();
  if (hitLimit(`register:${ip}`, 5, 60 * 60 * 1000)) {
    redirect("/register?error=Too%20many%20registration%20attempts.%20Try%20again%20later");
  }
  const parsed = registerSchema.safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    password: field(formData, "password"),
    company: field(formData, "company"),
    phone: field(formData, "phone"),
  });
  if (!parsed.success) redirect(`/register?error=${encodeURIComponent(firstError(parsed.error))}`);
  const planSlug = field(formData, "planSlug");
  const applicationSlug = field(formData, "applicationSlug").toLowerCase();
  const billingInterval = field(formData, "billingInterval") === "ANNUAL" ? "ANNUAL" as const : "MONTHLY" as const;
  const workspace = /^[a-z0-9-]+$/.test(applicationSlug) ? `/portal/applications/${applicationSlug}` : "/portal/dashboard";
  let token = "";
  try {
    const user = await registerClient({ ...parsed.data, planSlug: planSlug || undefined, billingInterval });
    token = await issueEmailVerification(user.id);
    await beginSession(user.id);
  } catch (error) {
    redirect(`/register?error=${encodeURIComponent(safeMessage(error))}`);
  }
  if (process.env.NODE_ENV !== "production") {
    redirect(`/verify-email?token=${encodeURIComponent(token)}&next=${encodeURIComponent(workspace)}`);
  }
  redirect(`${workspace}?notice=${encodeURIComponent(`Account created. ${mailNotice()}`)}`);
}

export async function requestPasswordReset(formData: FormData) {
  const ip = await clientIp();
  if (hitLimit(`reset:${ip}`, 5, 60 * 60 * 1000)) {
    redirect("/forgot-password?error=Too%20many%20reset%20attempts.%20Try%20again%20later");
  }
  const parsed = forgotSchema.safeParse({ email: field(formData, "email") });
  if (!parsed.success) redirect(`/forgot-password?error=${encodeURIComponent(firstError(parsed.error))}`);
  const token = await issuePasswordReset(parsed.data.email);
  const notice = `If that email belongs to an account, a reset link is ready. ${mailNotice()}`;
  if (process.env.NODE_ENV !== "production" && token) {
    redirect(`/forgot-password?notice=${encodeURIComponent(notice)}&dev=${encodeURIComponent(`/reset-password?token=${token}`)}`);
  }
  redirect(`/forgot-password?notice=${encodeURIComponent(notice)}`);
}

export async function completePasswordReset(formData: FormData) {
  const parsed = resetSchema.safeParse({ token: field(formData, "token"), password: field(formData, "password") });
  const token = field(formData, "token");
  if (!parsed.success) redirect(`/reset-password?token=${encodeURIComponent(token)}&error=${encodeURIComponent(firstError(parsed.error))}`);
  try {
    await resetPassword(parsed.data.token, parsed.data.password);
  } catch (error) {
    redirect(`/reset-password?token=${encodeURIComponent(token)}&error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect("/login?notice=Password%20updated.%20Sign%20in%20with%20the%20new%20password.");
}

export async function confirmEmailAddress(formData: FormData) {
  const parsed = verifySchema.safeParse({ token: field(formData, "token") });
  if (!parsed.success) redirect(`/verify-email?error=${encodeURIComponent(firstError(parsed.error))}`);
  try {
    await confirmEmail(parsed.data.token);
  } catch (error) {
    redirect(`/verify-email?token=${encodeURIComponent(parsed.data.token)}&error=${encodeURIComponent(safeMessage(error))}`);
  }
  const next = field(formData, "next");
  redirect(`${/^\/portal\/applications\/[a-z0-9-]+$/.test(next) ? next : "/portal/settings"}?notice=Email%20address%20confirmed`);
}

export async function requestEmailVerification() {
  const { requireUser } = await import("@/lib/auth");
  const user = await requireUser(["CLIENT"]);
  const token = await issueEmailVerification(user.id);
  if (process.env.NODE_ENV !== "production") {
    redirect(`/verify-email?token=${encodeURIComponent(token)}&notice=${encodeURIComponent(mailNotice())}`);
  }
  redirect(`/portal/settings?notice=${encodeURIComponent(mailNotice())}`);
}

export async function completeMfaSignIn(formData: FormData) {
  const challenge = field(formData, "challenge");
  const code = field(formData, "code");
  let destination = "/admin/dashboard";
  try {
    const userId = await userIdForMfaChallenge(challenge, code);
    const user = await (await import("@/lib/db")).db.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error("Account not found");
    await beginSession(user.id);
    destination = user.role === "CLIENT" ? "/portal/dashboard" : "/admin/dashboard";
  } catch (error) {
    redirect(`/login/mfa?challenge=${encodeURIComponent(challenge)}&error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect(destination);
}

export async function acceptInvite(formData: FormData) {
  const token = field(formData, "token");
  const parsed = resetSchema.safeParse({ token, password: field(formData, "password") });
  if (!parsed.success) redirect(`/accept-invite?token=${encodeURIComponent(token)}&error=${encodeURIComponent(firstError(parsed.error))}`);
  let destination = "/admin/dashboard";
  try {
    const user = await acceptInvitation(parsed.data.token, parsed.data.password);
    await beginSession(user.id);
    destination = user.role === "CLIENT" ? "/portal/dashboard" : "/admin/dashboard";
  } catch (error) {
    redirect(`/accept-invite?token=${encodeURIComponent(token)}&error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect(destination);
}

function securityPath(role: string) {
  return role === "CLIENT" ? "/portal/security" : "/admin/security";
}

export async function startMfa() {
  const { requireUser } = await import("@/lib/auth");
  const user = await requireUser();
  const uri = await beginMfa(user);
  redirect(`${securityPath(user.role)}?setup=${encodeURIComponent(uri)}`);
}

export async function confirmMfaSetup(formData: FormData) {
  const { requireUser } = await import("@/lib/auth");
  const user = await requireUser();
  try {
    await confirmMfa(user, field(formData, "code"));
  } catch (error) {
    redirect(`${securityPath(user.role)}?error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect(`${securityPath(user.role)}?notice=Authenticator%20app%20is%20on`);
}

export async function turnOffMfa(formData: FormData) {
  const { requireUser } = await import("@/lib/auth");
  const user = await requireUser();
  try {
    await disableMfa(user, field(formData, "code"));
  } catch (error) {
    redirect(`${securityPath(user.role)}?error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect(`${securityPath(user.role)}?notice=Authenticator%20app%20is%20off`);
}

export async function revokeSessions() {
  const { requireUser } = await import("@/lib/auth");
  const user = await requireUser();
  await revokeOtherSessions(user.id);
  redirect(`${securityPath(user.role)}?notice=Other%20sessions%20were%20revoked`);
}

export async function signOut() {
  await clearSessionCookie();
  redirect("/");
}
