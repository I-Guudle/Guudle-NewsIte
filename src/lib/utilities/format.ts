function stableIntl(value: string) {
  return value.replace(/[\u202f\u00a0]/g, " ");
}

export function formatMoney(cents: number, currency = "USD") {
  return stableIntl(new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100));
}

export function formatDate(value: Date | string | null | undefined, timeZone?: string) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return stableIntl(new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", ...(timeZone ? { timeZone } : {}) }).format(date));
}

export function safeMessage(error: unknown) {
  if (error instanceof Error && error.message.length > 0 && error.message.length < 180 && !/prisma|invocation|database/i.test(error.message)) {
    return error.message;
  }
  return "The change could not be saved";
}
