import { db } from "@/lib/db";

export async function createEnquiry(input: {
  kind: "CONTACT" | "QUOTE" | "CONSULTATION";
  name: string;
  email: string;
  company?: string;
  phone?: string;
  serviceName?: string;
  message: string;
}) {
  return db.contactEnquiry.create({
    data: {
      kind: input.kind,
      name: input.name,
      email: input.email,
      company: input.company || null,
      phone: input.phone || null,
      serviceName: input.serviceName || null,
      message: input.message,
    },
  });
}
