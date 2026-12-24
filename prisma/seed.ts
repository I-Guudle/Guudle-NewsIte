import { PrismaClient, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CATALOGUE, PLAN_ENTITLEMENTS } from "../src/lib/catalog/modules";
import { SOLUTION_OFFERINGS } from "../src/lib/pricing/offerings";

const db = new PrismaClient();

function requirePassword(name: string, value: string | undefined) {
  if (!value || value.length < 10) {
    throw new Error(`Set ${name} to at least 10 characters.`);
  }
  return value;
}

function hashPassword(value: string) {
  return bcrypt.hash(value, 12) as Promise<string>;
}

async function main() {
  if (process.env.NODE_ENV === "production" && process.env.SEED_ALLOW_PRODUCTION !== "true") {
    throw new Error("Refusing to seed while NODE_ENV=production. Set SEED_ALLOW_PRODUCTION=true to override.");
  }
  const adminPassword = requirePassword("SEED_ADMIN_PASSWORD", process.env.SEED_ADMIN_PASSWORD);
  const staffPassword = requirePassword("SEED_STAFF_PASSWORD", process.env.SEED_STAFF_PASSWORD);
  const clientPassword = requirePassword("SEED_CLIENT_PASSWORD", process.env.SEED_CLIENT_PASSWORD);
  const clientHash = await hashPassword(clientPassword);

  const plans = [
    { slug: "starter", name: "Starter", description: "For a small team running clients and projects in one workspace.", priceMonthly: "49.00", priceAnnual: "490.00", productName: "GUUDLE workspace", supportLevel: "Email", seatLimit: 5, storageMb: 1024, trialDays: 7, graceDays: 7, cancellationPolicy: "Cancellation takes effect at the end of the paid period. No payment method is required to start the trial.", features: ["CRM", "Sales", "Task Management", "Invoicing", "Email support"], entitlements: PLAN_ENTITLEMENTS.starter },
    { slug: "growth", name: "Growth", description: "For firms that need billing, contracts, and a client portal.", priceMonthly: "89.00", priceAnnual: "890.00", productName: "GUUDLE workspace", supportLevel: "Email and portal", seatLimit: 25, storageMb: 5120, trialDays: 7, graceDays: 7, cancellationPolicy: "Cancellation takes effect at the end of the paid period. No payment method is required to start the trial.", features: ["Everything in Starter", "Project Management", "Time Tracking", "Estimates", "Proposals", "Payments", "Client Collaboration"], entitlements: PLAN_ENTITLEMENTS.growth },
    { slug: "enterprise", name: "Enterprise", description: "For operators who need admin control and an audit trail.", priceMonthly: "249.00", priceAnnual: "2490.00", productName: "GUUDLE workspace", supportLevel: "Named contact", seatLimit: 100, storageMb: 20480, trialDays: 7, graceDays: 14, cancellationPolicy: "Cancellation takes effect at the end of the paid period. No payment method is required to start the trial.", features: ["Every published application", "Automation", "Audit log", "Role controls"], entitlements: PLAN_ENTITLEMENTS.enterprise },
  ];
  for (const plan of plans) {
    await db.plan.upsert({
      where: { slug: plan.slug },
      update: { name: plan.name, description: plan.description, priceMonthly: plan.priceMonthly, priceAnnual: plan.priceAnnual, productName: plan.productName, supportLevel: plan.supportLevel, seatLimit: plan.seatLimit, storageMb: plan.storageMb, trialDays: plan.trialDays, graceDays: plan.graceDays, cancellationPolicy: plan.cancellationPolicy, features: plan.features, entitlements: plan.entitlements, visibility: "PUBLISHED" },
      create: plan,
    });
  }
  for (const offering of SOLUTION_OFFERINGS) {
    await db.solutionOffering.upsert({
      where: { slug: offering.slug },
      update: { name: offering.name, summary: offering.summary, href: offering.href, features: [...offering.features], sortOrder: offering.sortOrder, billingRule: offering.billingRule },
      create: { slug: offering.slug, name: offering.name, summary: offering.summary, approach: offering.approach, href: offering.href, features: [...offering.features], sortOrder: offering.sortOrder, planSlug: offering.planSlug, billingRule: offering.billingRule, currency: "gbp", published: true },
    });
  }
  for (const application of CATALOGUE) {
    await db.catalogueApplication.upsert({
      where: { slug: application.slug },
      update: { name: application.name, description: application.description, category: application.category, features: [...application.features], entitlementKey: application.slug, trialDays: 7, demoPath: `/applications/${application.slug}/demo`, status: "PUBLISHED" },
      create: { slug: application.slug, name: application.name, description: application.description, category: application.category, icon: application.name, features: [...application.features], entitlementKey: application.slug, trialDays: 7, demoPath: `/applications/${application.slug}/demo`, sortOrder: application.sortOrder, status: "PUBLISHED" },
    });
  }

  const guudle = await db.organization.upsert({
    where: { slug: "guudle-it-solutions" },
    update: { name: "GUUDLE IT SOLUTIONS", type: "INTERNAL", status: "ACTIVE" },
    create: { name: "GUUDLE IT SOLUTIONS", slug: "guudle-it-solutions", type: "INTERNAL", status: "ACTIVE", email: "admin@guudle.example" },
  });

  async function upsertUser(email: string, data: Prisma.UserCreateInput) {
    const passwordHash = data.passwordHash;
    return db.user.upsert({
      where: { email },
      update: { name: data.name, role: data.role, accessRole: data.accessRole, passwordHash, status: "ACTIVE", title: data.title, department: data.department },
      create: data,
    });
  }

  await upsertUser("admin@guudle.example", {
    email: "admin@guudle.example",
    name: "GUUDLE Super Admin",
    passwordHash: await hashPassword(adminPassword),
    role: "SUPER_ADMIN",
    accessRole: "SUPER_ADMIN",
    title: "Platform owner",
    department: "Operations",
    organization: { connect: { id: guudle.id } },
  });
  const staff = await upsertUser("hassan@guudle.example", {
    email: "hassan@guudle.example",
    name: "Hassan Ade",
    passwordHash: await hashPassword(staffPassword),
    role: "STAFF",
    accessRole: "DELIVERY_STAFF",
    title: "Delivery lead",
    department: "Engineering",
    organization: { connect: { id: guudle.id } },
  });

  const growth = await db.plan.findUniqueOrThrow({ where: { slug: "growth" } });
  const starter = await db.plan.findUniqueOrThrow({ where: { slug: "starter" } });

  async function ensureClient(input: { slug: string; company: string; contact: string; email: string; project: string; invoiceNumber: string; invoiceStatus: "SENT" | "PAID"; invoiceTotal: string; paid: boolean }) {
    const organization = await db.organization.upsert({
      where: { slug: input.slug },
      update: { name: input.company, status: "ACTIVE", email: input.email },
      create: { name: input.company, slug: input.slug, type: "CLIENT", status: "ACTIVE", email: input.email },
    });
    await db.client.upsert({
      where: { organizationId: organization.id },
      update: { companyName: input.company, contactName: input.contact, email: input.email },
      create: { organizationId: organization.id, companyName: input.company, contactName: input.contact, email: input.email },
    });
    await db.user.upsert({
      where: { email: input.email },
      update: { name: input.contact, organizationId: organization.id, passwordHash: clientHash, role: "CLIENT", accessRole: "CLIENT_OWNER", status: "ACTIVE" },
      create: { email: input.email, name: input.contact, passwordHash: clientHash, role: "CLIENT", accessRole: "CLIENT_OWNER", organizationId: organization.id },
    });
    const existingSub = await db.subscription.findFirst({ where: { organizationId: organization.id } });
    if (!existingSub) {
      await db.subscription.create({
        data: {
          organizationId: organization.id,
          planId: input.slug === "northline" ? growth.id : starter.id,
          status: "TRIALING",
          currentPeriodEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        },
      });
    }
    const client = await db.client.findUniqueOrThrow({ where: { organizationId: organization.id } });
    let project = await db.project.findFirst({ where: { organizationId: organization.id, name: input.project } });
    if (!project) {
      project = await db.project.create({
        data: {
          organizationId: organization.id,
          clientId: client.id,
          name: input.project,
          description: "Seeded delivery workspace for local development.",
          status: "ACTIVE",
          budget: "18000.00",
          dueDate: new Date("2026-12-15T00:00:00.000Z"),
        },
      });
      await db.task.create({ data: { projectId: project.id, organizationId: organization.id, title: "Confirm scope with the client", status: "IN_PROGRESS", assigneeId: staff.id } });
    }
    const invoice = await db.invoice.findUnique({ where: { number: input.invoiceNumber } });
    if (!invoice) {
      const created = await db.invoice.create({
        data: {
          organizationId: organization.id,
          number: input.invoiceNumber,
          status: input.invoiceStatus,
          subtotal: input.invoiceTotal,
          tax: "0.00",
          total: input.invoiceTotal,
          dueDate: new Date("2026-11-01T00:00:00.000Z"),
          lines: { create: [{ description: "Platform delivery", quantity: 1, unitAmount: input.invoiceTotal }] },
        },
      });
      if (input.paid) {
        await db.payment.create({ data: { organizationId: organization.id, invoiceId: created.id, amount: input.invoiceTotal, status: "SUCCEEDED" } });
      }
    }
    return organization;
  }

  const northline = await ensureClient({
    slug: "northline",
    company: "Northline Logistics",
    contact: "Amira Hassan",
    email: "amira@northline.example",
    project: "Northline tracking portal",
    invoiceNumber: "INV-01001",
    invoiceStatus: "SENT",
    invoiceTotal: "4900.00",
    paid: false,
  });
  await ensureClient({
    slug: "malmal",
    company: "Malmal",
    contact: "Malmal Admin",
    email: "studio@malmal.example",
    project: "Malmal commerce refresh",
    invoiceNumber: "INV-01002",
    invoiceStatus: "PAID",
    invoiceTotal: "2500.00",
    paid: true,
  });

  const ticket = await db.supportTicket.findFirst({ where: { organizationId: northline.id, subject: "Need staging access" } });
  if (!ticket) {
    const amira = await db.user.findUniqueOrThrow({ where: { email: "amira@northline.example" } });
    await db.supportTicket.create({
      data: {
        organizationId: northline.id,
        createdById: amira.id,
        subject: "Need staging access",
        body: "Please share the staging URL and a login for the UAT review.",
        priority: "HIGH",
        status: "OPEN",
      },
    });
  }

  await db.serviceOffering.upsert({
    where: { slug: "custom-software" },
    update: {},
    create: { name: "Custom software", slug: "custom-software", description: "Product design and engineering for business systems.", monthlyPrice: "4500.00" },
  });
  await db.product.upsert({
    where: { sku: "GUUDLE-HOST" },
    update: {},
    create: { name: "Managed hosting", sku: "GUUDLE-HOST", description: "Hosting and operational care for a client platform.", price: "120.00" },
  });
  const contract = await db.contract.findFirst({ where: { organizationId: northline.id, title: "Northline delivery agreement" } });
  if (!contract) {
    const client = await db.client.findUniqueOrThrow({ where: { organizationId: northline.id } });
    await db.contract.create({
      data: { organizationId: northline.id, clientId: client.id, title: "Northline delivery agreement", status: "ACTIVE", value: "18000.00", startsOn: new Date("2026-10-01T00:00:00.000Z"), endsOn: new Date("2027-03-31T00:00:00.000Z") },
    });
  }

  const users = await db.user.findMany();
  for (const user of users) {
    const role = user.role === "SUPER_ADMIN" ? "OWNER" : user.role === "ADMIN" ? "ADMIN" : user.role === "STAFF" ? "MEMBER" : "OWNER";
    await db.organizationMembership.upsert({
      where: { organizationId_userId: { organizationId: user.organizationId, userId: user.id } },
      update: {},
      create: { organizationId: user.organizationId, userId: user.id, role },
    });
  }
  const organizations = await db.organization.findMany();
  for (const organization of organizations) {
    await db.organizationSetting.upsert({
      where: { organizationId: organization.id },
      update: {},
      create: { organizationId: organization.id },
    });
    await db.integrationConfiguration.upsert({
      where: { organizationId_provider: { organizationId: organization.id, provider: "stripe" } },
      update: {},
      create: { organizationId: organization.id, provider: "stripe", enabled: false },
    });
  }

  const permissionKeys = [
    "clients:write", "team:write", "projects:write", "tasks:write", "time:write",
    "invoices:write", "invoices:void", "invoices:refund", "subscriptions:write",
    "tickets:triage", "tickets:create", "documents:write", "reports:read", "audit:read",
    "billing:pay", "contracts:write", "catalog:write", "enquiries:read",
  ];
  for (const key of permissionKeys) {
    await db.permission.upsert({ where: { key }, update: {}, create: { key, description: key } });
  }
  const staffKeys = ["projects:write", "tasks:write", "time:write", "invoices:write", "tickets:triage", "documents:write", "reports:read", "contracts:write", "enquiries:read"];
  const clientKeys = ["tickets:create", "documents:write", "billing:pay"];
  const roleCatalog = [
    { key: "SUPER_ADMIN", name: "Super admin", keys: permissionKeys },
    { key: "ADMIN", name: "Admin", keys: permissionKeys },
    { key: "STAFF", name: "Staff", keys: staffKeys },
    { key: "CLIENT", name: "Client", keys: clientKeys },
  ];
  for (const role of roleCatalog) {
    const existing = await db.role.findFirst({ where: { key: role.key, organizationId: null } });
    const row = existing ?? await db.role.create({ data: { key: role.key, name: role.name } });
    for (const key of role.keys) {
      const permission = await db.permission.findUniqueOrThrow({ where: { key } });
      await db.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: row.id, permissionId: permission.id } },
        update: {},
        create: { roleId: row.id, permissionId: permission.id },
      });
    }
  }

  for (const user of users) {
    await db.authIdentity.upsert({
      where: { provider_providerSubject: { provider: "password", providerSubject: user.email } },
      update: { userId: user.id },
      create: { userId: user.id, provider: "password", providerSubject: user.email },
    });
  }

  const subscriptions = await db.subscription.findMany({ include: { plan: true, items: true } });
  for (const subscription of subscriptions) {
    if (subscription.items.length > 0) continue;
    const unitAmount = subscription.billingInterval === "ANNUAL" && subscription.plan.priceAnnual
      ? subscription.plan.priceAnnual
      : subscription.plan.priceMonthly;
    await db.subscriptionItem.create({
      data: { subscriptionId: subscription.id, planId: subscription.planId, quantity: 1, unitAmount },
    });
  }

  const offering = await db.serviceOffering.findUnique({ where: { slug: "custom-software" } });
  if (offering) {
    await db.servicePlan.upsert({
      where: { serviceOfferingId_name: { serviceOfferingId: offering.id, name: "Standard" } },
      update: {},
      create: { serviceOfferingId: offering.id, name: "Standard", price: offering.monthlyPrice ?? "4500.00" },
    });
  }

  const succeeded = await db.payment.findMany({ where: { status: "SUCCEEDED", invoiceId: { not: null } }, include: { allocations: true } });
  for (const payment of succeeded) {
    if (payment.allocations.length > 0 || !payment.invoiceId) continue;
    await db.paymentAllocation.create({
      data: { paymentId: payment.id, invoiceId: payment.invoiceId, amount: payment.amount },
    });
  }
}

main().then(() => db.$disconnect()).catch(async (error) => {
  console.error(error);
  await db.$disconnect();
  process.exit(1);
});
