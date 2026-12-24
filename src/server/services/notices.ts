import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { notificationDedupeKey } from "@/lib/billing/lifecycle";

const smtpReady = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM);

export async function queueNotice(input: {
  organizationId: string;
  kind: string;
  referenceType: string;
  referenceId: string;
  period: string;
  title: string;
  body: string;
  href?: string;
}) {
  const dedupeKey = notificationDedupeKey(input.kind, input.referenceId, input.period);
  const emailDetail = smtpReady()
    ? "SMTP host is set, but outbound email delivery is not connected yet."
    : "Email was not sent because SMTP is not configured.";
  try {
    await db.notificationDelivery.create({
      data: {
        organizationId: input.organizationId,
        kind: input.kind,
        channel: "EMAIL",
        dedupeKey,
        status: "SKIPPED",
        referenceType: input.referenceType,
        referenceId: input.referenceId,
        detail: emailDetail,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { created: false as const, dedupeKey };
    }
    throw error;
  }
  await db.notificationDelivery.create({
    data: {
      organizationId: input.organizationId,
      kind: input.kind,
      channel: "IN_APP",
      dedupeKey: `${dedupeKey}:in-app`,
      status: "RECORDED",
      referenceType: input.referenceType,
      referenceId: input.referenceId,
      detail: "In-app notice stored.",
    },
  });
  await db.portalNotification.create({
    data: { organizationId: input.organizationId, title: input.title, body: input.body, href: input.href || null },
  });
  return { created: true as const, dedupeKey, emailed: false };
}
