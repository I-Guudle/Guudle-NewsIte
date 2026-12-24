"use server";

import { redirect } from "next/navigation";
import { clientIp } from "@/lib/auth";
import { hitLimit } from "@/lib/security/rate-limit";
import { saveEnquiry } from "@/server/services/support";
import { safeMessage } from "@/lib/utilities/format";
import { consultationSchema, contactSchema, field, firstError, quoteSchema } from "@/lib/validation";

async function guard(kind: string, path: string) {
  const ip = await clientIp();
  if (hitLimit(`enquiry:${kind}:${ip}`, 8, 60 * 60 * 1000)) {
    redirect(`${path}?error=${encodeURIComponent("Too many submissions. Try again later")}`);
  }
}

export async function submitEnquiry(formData: FormData) {
  await guard("contact", "/contact");
  const parsed = contactSchema.safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    company: field(formData, "company"),
    message: field(formData, "message"),
  });
  if (!parsed.success) redirect(`/contact?error=${encodeURIComponent(firstError(parsed.error))}`);
  try {
    await saveEnquiry({ ...parsed.data, kind: "CONTACT" });
  } catch (error) {
    redirect(`/contact?error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect("/contact?notice=Enquiry%20received.%20The%20GUUDLE%20team%20can%20read%20it%20in%20the%20admin%20workspace.");
}

export async function submitQuote(formData: FormData) {
  await guard("quote", "/quote");
  const parsed = quoteSchema.safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    company: field(formData, "company"),
    phone: field(formData, "phone"),
    serviceName: field(formData, "serviceName"),
    message: field(formData, "message"),
  });
  if (!parsed.success) redirect(`/quote?error=${encodeURIComponent(firstError(parsed.error))}`);
  try {
    await saveEnquiry({ ...parsed.data, kind: "QUOTE" });
  } catch (error) {
    redirect(`/quote?error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect("/request-a-quote?notice=Quote%20request%20received.%20It%20is%20stored%20for%20the%20GUUDLE%20team.");
}

export async function submitConsultation(formData: FormData) {
  await guard("consultation", "/consultation");
  const parsed = consultationSchema.safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    company: field(formData, "company"),
    phone: field(formData, "phone"),
    serviceName: field(formData, "serviceName"),
    message: field(formData, "message"),
  });
  if (!parsed.success) redirect(`/consultation?error=${encodeURIComponent(firstError(parsed.error))}`);
  try {
    await saveEnquiry({ ...parsed.data, kind: "CONSULTATION" });
  } catch (error) {
    redirect(`/consultation?error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect("/book-a-consultation?notice=Consultation%20request%20received.%20It%20is%20stored%20for%20the%20GUUDLE%20team.");
}
