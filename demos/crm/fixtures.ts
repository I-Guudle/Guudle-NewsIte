import type { DemoCustomer } from "../shared/demo-fixtures";

export const crmFixtures: DemoCustomer[] = [
  { id: "sample-customer", name: "Sample customer", company: "Sample Trading", timeline: [{ id: "t1", label: "Profile opened in this demo" }, { id: "t2", label: "Follow-up note recorded as sample data" }] },
  { id: "sample-account", name: "Sample account", company: "Sample Studio", timeline: [{ id: "t3", label: "Account created for the demonstration" }] },
];
