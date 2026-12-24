import { z } from "zod";

export const emailSchema = z.string().trim().email().max(180).transform((value) => value.toLowerCase());
export const passwordSchema = z.string().min(10, "Use at least 10 characters").max(200);
export const optionalText = z.string().trim().max(5000).optional().or(z.literal(""));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(200),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailSchema,
  password: passwordSchema,
  company: z.string().trim().min(2).max(160),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailSchema,
  company: z.string().trim().max(160).optional().or(z.literal("")),
  message: z.string().trim().min(10).max(5000),
});

export const quoteSchema = contactSchema.extend({
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  serviceName: z.string().trim().min(2).max(160),
});

export const consultationSchema = contactSchema.extend({
  phone: z.string().trim().min(6).max(40),
  serviceName: z.string().trim().max(160).optional().or(z.literal("")),
});

export const forgotSchema = z.object({ email: emailSchema });

export const resetSchema = z.object({
  token: z.string().trim().min(20).max(200),
  password: passwordSchema,
});

export const verifySchema = z.object({
  token: z.string().trim().min(20).max(200),
});

export const projectSchema = z.object({
  organizationId: z.string().min(1),
  name: z.string().trim().min(2).max(160),
  description: optionalText,
  budget: z.string().trim().regex(/^\d+(\.\d{1,2})?$/).optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
});

export const taskSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().trim().min(2).max(180),
  assigneeId: z.string().optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
  status: z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE"]).optional(),
});

export const timeSchema = z.object({
  projectId: z.string().min(1),
  minutes: z.coerce.number().int().min(1).max(24 * 60),
  note: z.string().trim().max(500).optional().or(z.literal("")),
  billable: z.enum(["yes", "no"]),
});

export const ticketSchema = z.object({
  subject: z.string().trim().min(4).max(180),
  body: z.string().trim().min(4).max(5000),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  organizationId: z.string().optional().or(z.literal("")),
});

export const commentSchema = z.object({
  ticketId: z.string().min(1),
  body: z.string().trim().min(1).max(5000),
});

export const teamSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailSchema,
  accessRole: z.enum(["SYSTEM_ADMINISTRATOR", "OPERATIONS_MANAGER", "PROJECT_MANAGER", "FINANCE_MANAGER", "FINANCE_STAFF", "SALES_MANAGER", "SUPPORT_AGENT", "DELIVERY_STAFF", "AUDITOR"]),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  department: z.string().trim().max(120).optional().or(z.literal("")),
});

export const contractSchema = z.object({
  organizationId: z.string().min(1),
  title: z.string().trim().min(2).max(180),
  value: z.string().trim().regex(/^\d+(\.\d{1,2})?$/),
  startsOn: z.string().optional().or(z.literal("")),
  endsOn: z.string().optional().or(z.literal("")),
});

export const catalogServiceSchema = z.object({
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().min(2).max(2000),
  monthlyPrice: z.string().trim().regex(/^\d+(\.\d{1,2})?$/).optional().or(z.literal("")),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  sku: z.string().trim().min(2).max(40),
  description: z.string().trim().min(2).max(2000),
  price: z.string().trim().regex(/^\d+(\.\d{1,2})?$/),
});

export const planChangeSchema = z.object({
  subscriptionId: z.string().min(1),
  planId: z.string().min(1),
  mode: z.enum(["renewal", "immediate"]),
});

export function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Check the form and try again";
}
