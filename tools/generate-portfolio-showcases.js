const fs = require('fs');
const path = require('path');

const pages = [
  {
    slug: 'logistics-management-system',
    oldId: 'fleet-management',
    title: 'Logistics Management System',
    category: 'Logistics Solutions',
    description: 'Demonstration logistics platform covering fleet, shipments, warehouses, routing, and operational monitoring.',
    overview: 'A logistics operations showcase for dispatch, fleet, warehouse, and delivery teams. The interface is a product demonstration with fictional operational data.',
    features: ['Logistics Dashboard', 'Fleet Management', 'Vehicle Tracking', 'Driver Management', 'Shipment Management', 'Delivery Scheduling', 'Route Planning', 'Warehouse Management', 'Inventory Tracking', 'Order Processing', 'Transport Management', 'Delivery Performance Reports', 'Real-Time Operational Monitoring'],
    visual: `
      <div class="dash lgx" role="img" aria-label="Logistics dashboard demonstration with tracking map and shipment statuses">
        <aside class="lgx-side">
          <div class="lgx-brand">GUUDLE LOGISTICS</div>
          <a class="is-on" href="#dash">Dashboard</a>
          <a href="#dash">Fleet</a><a href="#dash">Tracking</a><a href="#dash">Drivers</a>
          <a href="#dash">Shipments</a><a href="#dash">Warehouse</a><a href="#dash">Routes</a><a href="#dash">Reports</a>
        </aside>
        <div class="lgx-main">
          <div class="lgx-kpis">
            <div class="lgx-kpi"><b>48</b><span>Vehicles on duty</span></div>
            <div class="lgx-kpi"><b>126</b><span>Shipments today</span></div>
            <div class="lgx-kpi"><b>91%</b><span>On-time demo rate</span></div>
            <div class="lgx-kpi"><b>17</b><span>Open exceptions</span></div>
          </div>
          <div class="lgx-board">
            <div class="lgx-map" aria-hidden="true">
              <div class="lgx-road" style="left:8%;top:46%;width:84%;height:6px"></div>
              <div class="lgx-road" style="left:38%;top:12%;width:6px;height:76%"></div>
              <div class="lgx-pin" style="left:22%;top:42%"></div>
              <div class="lgx-pin" style="left:51%;top:28%"></div>
              <div class="lgx-pin" style="left:67%;top:58%"></div>
              <div class="lgx-pin" style="left:34%;top:66%"></div>
            </div>
            <div class="lgx-list">
              <strong>Live delivery board</strong>
              <p>VH-204 · Route A12 · <span class="lgx-chip">In transit</span></p>
              <p>VH-118 · Route C03 · <span class="lgx-chip warn">Delayed</span></p>
              <p>VH-331 · Depot North · <span class="lgx-chip">Loading</span></p>
              <p>SH-9081 · Warehouse B · Packed</p>
              <p>SH-9088 · Out for delivery</p>
            </div>
          </div>
        </div>
      </div>`,
  },
  {
    slug: 'healthcare-management-platform',
    oldId: 'healthcare-platform',
    title: 'Integrated Healthcare Management Platform',
    category: 'Enterprise Solutions',
    description: 'Demonstration healthcare administration platform for hospital operations, scheduling, and reporting. Fictional data only.',
    overview: 'An enterprise healthcare operations showcase covering hospital administration, scheduling, pharmacy, laboratory, billing, and role-based access. All records on this page are fictional demonstration data. No real patient information is shown.',
    features: ['Healthcare Dashboard', 'Hospital Management', 'Patient Registration', 'EMR', 'Appointment Scheduling', 'Doctor and Staff Management', 'Pharmacy', 'Laboratory', 'Billing and Payments', 'Insurance', 'Patient Portal', 'Medical Reporting', 'Role-Based Access', 'Audit Trails', 'Healthcare Data Integration'],
    visual: `
      <div class="dash hcx" role="img" aria-label="Healthcare administration dashboard with fictional demonstration records">
        <div class="hcx-top"><strong>GUUDLE CARE OPS</strong><span>Demo hospital workspace · fictional records only</span></div>
        <div class="hcx-body">
          <nav class="hcx-nav">
            <span class="is-on">Dashboard</span><span>Registration</span><span>Appointments</span>
            <span>Wards</span><span>Pharmacy</span><span>Laboratory</span><span>Billing</span><span>Audit</span>
          </nav>
          <div class="hcx-main">
            <div class="hcx-cards">
              <div class="hcx-card"><b>36</b>Demo appointments today</div>
              <div class="hcx-card"><b>8</b>Departments on rota</div>
              <div class="hcx-card"><b>14</b>Open lab requests</div>
              <div class="hcx-card"><b>5</b>Pharmacy queues</div>
            </div>
            <div class="hcx-grid">
              <div class="hcx-panel">
                <strong>Clinic schedule · demonstration</strong>
                <div class="hcx-row"><span>09:00 · Demo Clinic A</span><span class="hcx-tag">Checked in</span></div>
                <div class="hcx-row"><span>09:30 · Demo Clinic B</span><span class="hcx-tag">Waiting</span></div>
                <div class="hcx-row"><span>10:00 · Demo Imaging</span><span class="hcx-tag">Scheduled</span></div>
                <div class="hcx-row"><span>10:30 · Demo Therapy</span><span class="hcx-tag">Scheduled</span></div>
              </div>
              <div class="hcx-panel">
                <strong>Department activity</strong>
                <div class="hcx-row"><span>Outpatients</span><span>18 slots</span></div>
                <div class="hcx-row"><span>Laboratory</span><span>14 open</span></div>
                <div class="hcx-row"><span>Pharmacy</span><span>9 ready</span></div>
                <div class="hcx-row"><span>Billing desk</span><span>6 drafts</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>`,
  },
  {
    slug: 'financial-management-system',
    oldId: 'financial-management',
    title: 'Financial Management & Accounting System',
    category: 'Finance Solutions',
    description: 'Demonstration finance platform for ledger, invoicing, cash flow, budgets, and audit trails.',
    overview: 'A finance operations showcase covering ledger control, payables, receivables, invoicing, reconciliation, and reporting. Figures on this page are fictional demonstration values.',
    features: ['Financial Dashboard', 'General Ledger', 'Chart of Accounts', 'Accounts Payable', 'Accounts Receivable', 'Invoicing', 'Expense Management', 'Bank Reconciliation', 'Budget Management', 'Cash Flow Monitoring', 'Financial Reporting', 'Tax Management', 'Payment Management', 'Financial Audit Trails'],
    visual: `
      <div class="dash fnx" role="img" aria-label="Financial dashboard demonstration with fictional revenue and cash figures">
        <div class="fnx-head"><h3>Guudle Finance Desk</h3><span>Period: Demo FY · fictional figures</span></div>
        <div class="fnx-kpis">
          <div class="fnx-kpi"><b>£128,400</b>Demo revenue</div>
          <div class="fnx-kpi"><b>£76,220</b>Demo expenses</div>
          <div class="fnx-kpi"><b>£41,080</b>Demo cash</div>
          <div class="fnx-kpi"><b>19</b>Open invoices</div>
        </div>
        <div class="fnx-grid">
          <div class="fnx-panel">
            <strong>Cash movement</strong>
            <div class="fnx-bars" aria-hidden="true">
              <i style="height:46%"></i><i style="height:62%"></i><i style="height:38%"></i><i style="height:74%"></i>
              <i style="height:58%"></i><i style="height:81%"></i><i style="height:67%"></i>
            </div>
          </div>
          <div class="fnx-panel">
            <strong>Recent demo transactions</strong>
            <table>
              <tr><th>Ref</th><th>Type</th><th>Amount</th></tr>
              <tr><td>INV-2041</td><td>Receivable</td><td>£2,400</td></tr>
              <tr><td>BILL-118</td><td>Payable</td><td>£860</td></tr>
              <tr><td>EXP-77</td><td>Expense</td><td>£145</td></tr>
              <tr><td>BNK-09</td><td>Reconcile</td><td>£3,120</td></tr>
            </table>
          </div>
        </div>
      </div>`,
  },
  {
    slug: 'government-civic-services-portal',
    oldId: 'civic-portal',
    title: 'Government & Civic Services Portal',
    category: 'Government Solutions',
    description: 'Demonstration civic portal for citizen requests, applications, permits, and administrative reporting.',
    overview: 'A government services showcase covering citizen registration, applications, case handling, permits, notifications, and audit controls. Request names and figures are fictional demonstration data.',
    features: ['Government Administration Dashboard', 'Citizen Registration', 'Citizen Service Requests', 'Online Applications', 'Case Management', 'Document Management', 'Permit and Licence Applications', 'Department Management', 'Public Service Notifications', 'Service Request Tracking', 'Reports and Analytics', 'Administrative Access Control', 'Audit and Compliance'],
    visual: `
      <div class="dash gvx" role="img" aria-label="Government administration dashboard with fictional civic requests">
        <div class="gvx-banner"><strong>Civic Services Desk</strong><span>Demo authority workspace</span></div>
        <div class="gvx-body">
          <div class="gvx-nav">
            <div class="is-on">Administration</div><div>Citizen requests</div><div>Applications</div>
            <div>Permits</div><div>Departments</div><div>Compliance</div>
          </div>
          <div class="gvx-main">
            <div class="gvx-stats">
              <div class="gvx-stat"><b>64</b>Open requests</div>
              <div class="gvx-stat"><b>21</b>Applications today</div>
              <div class="gvx-stat"><b>9</b>Permits in review</div>
              <div class="gvx-stat"><b>4</b>Departments active</div>
            </div>
            <div class="gvx-cols">
              <div class="gvx-panel">
                <strong>Service request queue</strong>
                <p>CR-1008 · Street lighting · <span class="gvx-status">Assigned</span></p>
                <p>CR-1011 · Waste collection · <span class="gvx-status">In progress</span></p>
                <p>AP-441 · Trade licence · <span class="gvx-status">Review</span></p>
                <p>AP-447 · Building permit · <span class="gvx-status">Documents</span></p>
              </div>
              <div class="gvx-panel">
                <strong>Department activity</strong>
                <p>Public works · 18 open</p>
                <p>Licensing · 9 in review</p>
                <p>Housing desk · 7 updates</p>
                <p>Records office · 12 filed</p>
              </div>
            </div>
          </div>
        </div>
      </div>`,
  },
  {
    slug: 'enterprise-erp-platform',
    oldId: 'erp-platform',
    title: 'Enterprise Resource Planning Platform',
    category: 'Enterprise Solutions',
    description: 'Demonstration ERP covering HR, finance, inventory, procurement, sales, warehouse, and branch reporting.',
    overview: 'An ERP showcase that brings departmental operations into one workspace. Inventory, purchasing, and branch figures on this page are fictional demonstration data.',
    features: ['ERP Dashboard', 'Human Resources', 'Finance and Accounting', 'Inventory', 'Procurement', 'Sales', 'Purchase Orders', 'Warehouse', 'Branch Management', 'Project Management', 'Supplier Management', 'Employee Management', 'Business Intelligence', 'Consolidated Reporting'],
    visual: `
      <div class="dash erx" role="img" aria-label="ERP dashboard demonstration with departmental summaries">
        <div class="erx-top">
          <span class="is-on">Overview</span><span>HR</span><span>Finance</span><span>Inventory</span>
          <span>Procurement</span><span>Sales</span><span>Warehouse</span><span>Branches</span>
        </div>
        <div class="erx-body">
          <div class="erx-mods">
            <div class="erx-mod"><b>214</b>Open orders</div>
            <div class="erx-mod"><b>38</b>Purchase orders</div>
            <div class="erx-mod"><b>1,204</b>SKU lines</div>
            <div class="erx-mod"><b>6</b>Branches</div>
            <div class="erx-mod"><b>92</b>Employees</div>
            <div class="erx-mod"><b>17</b>Projects</div>
          </div>
          <div class="erx-grid">
            <div class="erx-panel"><strong>Inventory cover</strong><div class="erx-bar"><i style="width:72%"></i></div><div class="erx-bar"><i style="width:48%"></i></div><div class="erx-bar"><i style="width:86%"></i></div></div>
            <div class="erx-panel"><strong>Purchasing</strong><p>PO-3301 awaiting approval</p><p>PO-3308 goods received</p><p>Supplier review · 4 open</p></div>
            <div class="erx-panel"><strong>Branch snapshot</strong><p>North · demo sales 42</p><p>Harbour · demo sales 31</p><p>Central · demo sales 55</p></div>
          </div>
        </div>
      </div>`,
  },
  {
    slug: 'saas-analytics-platform',
    oldId: 'analytics-platform',
    title: 'Business Intelligence & Analytics Platform',
    category: 'SaaS Solutions',
    description: 'Demonstration analytics workspace for KPIs, visual reports, exports, and scheduled reporting.',
    overview: 'A SaaS analytics showcase for KPI monitoring, interactive charts, and scheduled reports. Chart values are fictional demonstration data.',
    features: ['Analytics Dashboard', 'Business Intelligence', 'Data Visualisation', 'Custom Reports', 'KPI Monitoring', 'Performance Analysis', 'Data Integration', 'Interactive Charts', 'Real-Time Reporting', 'Data Export', 'Scheduled Reports', 'User-Based Access'],
    visual: `
      <div class="dash anx" role="img" aria-label="Analytics dashboard demonstration with fictional KPI charts">
        <div class="anx-head"><strong>Guudle Insight Studio</strong><span>Demo workspace · scheduled report 06:00</span></div>
        <div class="anx-kpis">
          <div class="anx-kpi"><b>84.2</b>Demo NPS index</div>
          <div class="anx-kpi"><b>12.4k</b>Events today</div>
          <div class="anx-kpi"><b>7</b>Live reports</div>
          <div class="anx-kpi"><b>3</b>Data sources</div>
        </div>
        <div class="anx-grid">
          <div class="anx-panel">
            <strong>Performance trend</strong>
            <div class="anx-chart" aria-hidden="true">
              <i style="height:40%"></i><i style="height:55%"></i><i style="height:48%"></i><i style="height:70%"></i>
              <i style="height:62%"></i><i style="height:78%"></i><i style="height:66%"></i><i style="height:88%"></i>
            </div>
          </div>
          <div class="anx-panel">
            <strong>Report widgets</strong>
            <p>Sales KPI pack · ready</p>
            <p>Operations export · CSV</p>
            <p>Weekly board report · scheduled</p>
            <p>Access role · Analyst demo</p>
          </div>
        </div>
      </div>`,
  },
  {
    slug: 'saas-booking-platform',
    oldId: 'booking-platform',
    title: 'Online Booking & Reservation Platform',
    category: 'SaaS Solutions',
    description: 'Demonstration booking platform for calendars, availability, payments, and reservation reporting.',
    overview: 'A booking and reservation showcase covering calendars, staff availability, notifications, payments, and cancellations. Diary entries are fictional demonstration data.',
    features: ['Booking Dashboard', 'Online Reservations', 'Calendar Management', 'Appointment Scheduling', 'Staff Availability', 'Resource Management', 'Customer Management', 'Booking Notifications', 'Payment Integration', 'Cancellation Management', 'Booking History', 'Reports and Analytics'],
    visual: `
      <div class="dash bkx" role="img" aria-label="Booking dashboard demonstration with reservation calendar">
        <div class="bkx-top"><strong>Guudle Reserve</strong><span>Demo diary · this week</span></div>
        <div class="bkx-body">
          <div class="bkx-cal">
            <strong>Reservation calendar</strong>
            <div class="bkx-days">
              <span>Mon</span><span class="has">Tue<br>4</span><span>Wed</span><span class="has">Thu<br>6</span>
              <span>Fri</span><span class="has">Sat<br>8</span><span>Sun</span>
              <span class="has">09:00</span><span>10:00</span><span class="has">11:00</span><span>12:00</span>
              <span class="has">13:00</span><span>14:00</span><span>15:00</span>
            </div>
          </div>
          <div class="bkx-side">
            <div class="bkx-card"><strong>Upcoming</strong><p>RS-220 · Studio A · <span class="bkx-pill">Confirmed</span></p><p>RS-221 · Room 3 · <span class="bkx-pill">Pending</span></p></div>
            <div class="bkx-card"><strong>Availability</strong><p>Staff demo rota · 5 open</p><p>Resource hold · Projector 2</p></div>
            <div class="bkx-card"><strong>Today</strong><p>18 bookings · 2 cancellations</p></div>
          </div>
        </div>
      </div>`,
  },
  {
    slug: 'saas-customer-portal',
    oldId: 'customer-portal',
    title: 'Customer Self-Service Portal',
    category: 'SaaS Solutions',
    description: 'Demonstration customer portal for accounts, subscriptions, invoices, tickets, and documents.',
    overview: 'A customer self-service showcase covering accounts, subscriptions, billing, support, documents, and security settings. Account figures are fictional demonstration data.',
    features: ['Customer Dashboard', 'Customer Accounts', 'Subscription Management', 'Billing and Invoices', 'Online Payments', 'Service Requests', 'Support Tickets', 'Document Management', 'Account Notifications', 'Customer Communication', 'Service History', 'Profile and Security Settings'],
    visual: `
      <div class="dash cpx" role="img" aria-label="Customer portal dashboard demonstration with fictional account data">
        <div class="cpx-top"><strong>Guudle Customer Home</strong><span>Demo account · Northline Studio</span></div>
        <div class="cpx-body">
          <div class="cpx-hello"><strong>Welcome back</strong><p>Subscription: Demo Growth · renews 12 Jan · fictional account</p></div>
          <div class="cpx-grid">
            <div class="cpx-card">
              <b>£420.00</b>Outstanding demo invoices
              <div class="cpx-row"><span>INV-8801</span><span>Due</span></div>
              <div class="cpx-row"><span>INV-8794</span><span>Paid</span></div>
              <div class="cpx-row"><span>INV-8788</span><span>Paid</span></div>
            </div>
            <div class="cpx-card">
              <strong>Support and activity</strong>
              <div class="cpx-row"><span>TK-441 · Access request</span><span>Open</span></div>
              <div class="cpx-row"><span>TK-438 · Billing query</span><span>Waiting</span></div>
              <div class="cpx-row"><span>Document pack · March</span><span>Ready</span></div>
            </div>
          </div>
        </div>
      </div>`,
  },
  {
    slug: 'saas-business-management-platform',
    oldId: 'business-management',
    title: 'Business Management & Operations Platform',
    category: 'SaaS Solutions',
    description: 'Demonstration business workspace for CRM, projects, tasks, time, invoicing, and team reporting.',
    overview: 'A business management showcase covering CRM, sales, projects, tasks, time, estimates, invoicing, collaboration, and automation. Workspace figures are fictional demonstration data.',
    features: ['Business Overview Dashboard', 'CRM', 'Sales', 'Projects', 'Tasks', 'Time Tracking', 'Estimates and Proposals', 'Invoicing and Payments', 'Client Collaboration', 'Business Automation', 'Staff Management', 'Reports and Analytics', 'Subscription Management'],
    visual: `
      <div class="dash bmx" role="img" aria-label="Business management dashboard demonstration with fictional workspace figures">
        <div class="bmx-top"><strong>Guudle Business Workspace</strong><span>Demo operations board</span></div>
        <div class="bmx-body">
          <div class="bmx-kpis">
            <div class="bmx-kpi"><b>£36.2k</b>Demo revenue</div>
            <div class="bmx-kpi"><b>14</b>Active projects</div>
            <div class="bmx-kpi"><b>27</b>Active clients</div>
            <div class="bmx-kpi"><b>41</b>Open tasks</div>
            <div class="bmx-kpi"><b>9</b>Unpaid invoices</div>
          </div>
          <div class="bmx-grid">
            <div class="bmx-panel">
              <strong>Team activity</strong>
              <div class="bmx-task"><span>Proposal · Harbour Fit-out</span><span>Review</span></div>
              <div class="bmx-task"><span>Task · Invoice chase</span><span>Today</span></div>
              <div class="bmx-task"><span>Time · Project Atlas</span><span>6.5h</span></div>
              <div class="bmx-task"><span>Client note · Demo Co</span><span>New</span></div>
            </div>
            <div class="bmx-panel">
              <strong>Outstanding invoices</strong>
              <div class="bmx-task"><span>INV-512</span><span>£1,200</span></div>
              <div class="bmx-task"><span>INV-518</span><span>£860</span></div>
              <div class="bmx-task"><span>INV-521</span><span>£2,040</span></div>
            </div>
          </div>
        </div>
      </div>`,
  },
  {
    slug: 'crm-platform',
    oldId: 'crm-platform',
    title: 'CRM Platform',
    category: 'SaaS Platforms',
    description: 'Demonstration CRM for pipelines, customer records, activity history, and service follow-up. Fictional data only.',
    overview: 'A CRM showcase for sales and service teams. Pipeline values, account names, and activity notes on this page are fictional demonstration data.',
    features: ['CRM Dashboard', 'Pipeline Management', 'Customer Records', 'Activity Timeline', 'Task Follow-up', 'Team Visibility', 'Service Notes', 'Role-based Access'],
    visual: `
      <div class="dash crmx" role="img" aria-label="CRM dashboard demonstration with fictional pipeline and account activity">
        <aside class="crmx-side">
          <div class="crmx-brand">GUUDLE CRM</div>
          <span class="is-on">Pipeline</span><span>Accounts</span><span>Activities</span><span>Tasks</span><span>Reports</span>
        </aside>
        <div class="crmx-main">
          <div class="crmx-kpis">
            <div><b>18</b><span>Open opportunities</span></div>
            <div><b>£42k</b><span>Demo pipeline</span></div>
            <div><b>7</b><span>Follow-ups today</span></div>
            <div><b>3</b><span>Service cases</span></div>
          </div>
          <div class="crmx-board">
            <div class="crmx-col"><strong>Qualified</strong><p>Demo Account A · £6.4k</p><p>Demo Account B · £3.1k</p></div>
            <div class="crmx-col"><strong>Proposal</strong><p>Demo Account C · £9.8k</p><p>Demo Account D · £4.2k</p></div>
            <div class="crmx-col"><strong>Negotiation</strong><p>Demo Account E · £12.0k</p></div>
          </div>
          <div class="crmx-feed">
            <strong>Activity timeline</strong>
            <p>09:20 · Call logged · Demo Account C</p>
            <p>11:05 · Proposal sent · Demo Account E</p>
            <p>14:40 · Service note · Demo Account A</p>
          </div>
        </div>
      </div>`,
  },
  {
    slug: 'education-learning-portal',
    oldId: 'education-portal',
    title: 'Education Learning Portal',
    category: 'SaaS Platforms',
    description: 'Demonstration learning portal for programmes, enrolment, and student-facing resources. Fictional data only.',
    overview: 'An education portal showcase covering programme catalogues, enrolment, and authenticated learning resources. Learner names and figures are fictional demonstration data.',
    features: ['Programme Catalogue', 'Enrolment Workflows', 'Student Resource Area', 'Course Schedules', 'Content Management', 'Progress Overview', 'Responsive Learning UI'],
    visual: `
      <div class="dash edx" role="img" aria-label="Education learning portal demonstration with fictional programme and enrolment figures">
        <div class="edx-top"><strong>GUUDLE CAMPUS</strong><span>Demo learning portal · fictional records only</span></div>
        <div class="edx-body">
          <nav class="edx-nav"><span class="is-on">Programmes</span><span>Enrolment</span><span>Resources</span><span>Schedule</span></nav>
          <div class="edx-main">
            <div class="edx-cards">
              <div><b>12</b>Demo programmes</div>
              <div><b>46</b>Open enrolments</div>
              <div><b>8</b>Resource packs</div>
            </div>
            <div class="edx-list">
              <div><span>Applied Digital Skills</span><span>Enrolment open</span></div>
              <div><span>Operations Diploma</span><span>Starts 12 Jan</span></div>
              <div><span>Data Foundations</span><span>Waitlist</span></div>
              <div><span>Leadership Studio</span><span>Resources published</span></div>
            </div>
          </div>
        </div>
      </div>`,
  },
  {
    slug: 'multi-vendor-marketplace',
    oldId: 'marketplace-platform',
    title: 'Multi-Vendor Marketplace',
    category: 'E-Commerce',
    description: 'Demonstration marketplace for vendor onboarding, catalogue control, and order orchestration. Fictional data only.',
    overview: 'A multi-vendor commerce showcase. Seller names, order values, and catalogue counts are fictional demonstration data.',
    features: ['Vendor Onboarding', 'Shared Checkout', 'Catalogue Governance', 'Order Orchestration', 'Vendor Dashboards', 'Commission Overview', 'Admin Controls'],
    visual: `
      <div class="dash mktx" role="img" aria-label="Marketplace administration demonstration with fictional vendors and orders">
        <div class="mktx-top"><strong>GUUDLE MARKET</strong><span>Demo operator console</span></div>
        <div class="mktx-kpis">
          <div><b>24</b>Active vendors</div>
          <div><b>186</b>Live listings</div>
          <div><b>39</b>Orders today</div>
          <div><b>£7.4k</b>Demo GMV</div>
        </div>
        <div class="mktx-grid">
          <div class="mktx-panel">
            <strong>Vendor queue</strong>
            <p>Northline Goods · Review</p>
            <p>Harbour Home · Approved</p>
            <p>Cedar Supply · Documents</p>
          </div>
          <div class="mktx-panel">
            <strong>Order board</strong>
            <p>ORD-4412 · Packed</p>
            <p>ORD-4418 · Awaiting vendor</p>
            <p>ORD-4421 · Dispatched</p>
          </div>
        </div>
      </div>`,
  },
];

const PAGE_META = {
  'logistics-management-system': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'PostgreSQL', 'REST APIs', 'Cloud Infrastructure'],
    related: [
      { name: 'Logistics Management', href: '../services/delivery-platforms.html' },
      { name: 'Software Development', href: '../services/custom-software-development.html' },
      { name: 'Cloud & Hosting', href: '../services/cloud-solutions.html' },
    ],
  },
  'healthcare-management-platform': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'PHP', 'MySQL', 'REST APIs', 'Cloud Infrastructure'],
    related: [
      { name: 'Healthcare Management', href: '../services/healthcare-platforms.html' },
      { name: 'Software Development', href: '../services/custom-software-development.html' },
      { name: 'Cloud & Hosting', href: '../services/cloud-solutions.html' },
    ],
  },
  'financial-management-system': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'PostgreSQL', 'REST APIs'],
    related: [
      { name: 'Financial Management', href: '../services/fintech-platforms.html' },
      { name: 'Software Development', href: '../services/custom-software-development.html' },
      { name: 'Analytics Platforms', href: '../services/analytics-dashboards.html' },
    ],
  },
  'government-civic-services-portal': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'PHP', 'PostgreSQL', 'REST APIs', 'Cloud Infrastructure'],
    related: [
      { name: 'Government Portals', href: '../industries/government.html' },
      { name: 'Web Development', href: '../services/website-development.html' },
      { name: 'Software Development', href: '../services/custom-software-development.html' },
    ],
  },
  'enterprise-erp-platform': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'PostgreSQL', 'REST APIs', 'Cloud Infrastructure'],
    related: [
      { name: 'ERP Solutions', href: '../services/erp-platforms.html' },
      { name: 'Software Development', href: '../services/custom-software-development.html' },
      { name: 'Cloud & Hosting', href: '../services/cloud-solutions.html' },
    ],
  },
  'saas-analytics-platform': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Node.js', 'REST APIs', 'Cloud Infrastructure'],
    related: [
      { name: 'Analytics Platforms', href: '../services/analytics-dashboards.html' },
      { name: 'SaaS Solutions', href: '../services/saas-platforms.html' },
      { name: 'Software Development', href: '../services/custom-software-development.html' },
    ],
  },
  'saas-booking-platform': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'MySQL', 'REST APIs'],
    related: [
      { name: 'SaaS Solutions', href: '../services/saas-platforms.html' },
      { name: 'Web Development', href: '../services/website-development.html' },
      { name: 'Software Development', href: '../services/custom-software-development.html' },
    ],
  },
  'saas-customer-portal': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Supabase', 'REST APIs'],
    related: [
      { name: 'SaaS Solutions', href: '../services/saas-platforms.html' },
      { name: 'Software Development', href: '../services/custom-software-development.html' },
      { name: 'UI/UX & Product Design', href: '../services/ui-ux-design.html' },
    ],
  },
  'saas-business-management-platform': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Next.js', 'Supabase', 'REST APIs'],
    related: [
      { name: 'Business Management', href: '../saas/index.html' },
      { name: 'CRM Platforms', href: '../services/crm-systems.html' },
      { name: 'SaaS Solutions', href: '../services/saas-platforms.html' },
    ],
  },
  'guudle-taxi': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'REST APIs', 'Cloud Infrastructure'],
    related: [
      { name: 'Mobile App Development', href: '../services/mobile-app.html' },
      { name: 'Logistics Management', href: '../services/delivery-platforms.html' },
      { name: 'Software Development', href: '../services/custom-software-development.html' },
    ],
  },
  'crm-platform': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Node.js', 'PostgreSQL', 'REST APIs'],
    related: [
      { name: 'CRM Platforms', href: '../services/crm-systems.html' },
      { name: 'SaaS Solutions', href: '../services/saas-platforms.html' },
      { name: 'Software Development', href: '../services/custom-software-development.html' },
    ],
  },
  'education-learning-portal': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'PHP', 'MySQL', 'REST APIs'],
    related: [
      { name: 'Web Development', href: '../services/website-development.html' },
      { name: 'SaaS Solutions', href: '../services/saas-platforms.html' },
      { name: 'UI/UX & Product Design', href: '../services/ui-ux-design.html' },
    ],
  },
  'multi-vendor-marketplace': {
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'PHP', 'MySQL', 'REST APIs', 'Cloud Infrastructure'],
    related: [
      { name: 'E-Commerce Development', href: '../services/ecommerce.html' },
      { name: 'SaaS Solutions', href: '../services/saas-platforms.html' },
      { name: 'Software Development', href: '../services/custom-software-development.html' },
    ],
  },
};

const taxi = {
  slug: 'guudle-taxi',
  oldId: 'guudle-taxi',
  title: 'Guudle Taxi – Taxi Booking & Fleet Management Application',
  category: 'Mobile App Development',
  description: 'Demonstration taxi booking and fleet platform with passenger app, driver app, and admin ride monitoring.',
  overview: 'Guudle Taxi is presented as a three-part transportation product: a passenger booking app, a driver operations app, and an admin dashboard for fleet and live ride monitoring. Maps, fares, and trip figures are fictional demonstration data.',
  features: [
    'Passenger registration and login',
    'Location, pickup, and destination',
    'Fare estimate and booking',
    'Driver tracking and ride status',
    'Passenger payments and trip history',
    'Ratings, notifications, and support',
    'Driver registration and verification',
    'Driver dashboard and availability',
    'Ride requests with accept or reject',
    'Navigation and passenger information',
    'Driver earnings, trip history, and ratings',
    'Admin fleet, driver, and passenger management',
    'Bookings and live ride monitoring',
    'Fares, payments, and commissions',
    'Admin reports, complaints, and support',
  ],
};

function shell(page, bodyVisual) {
  const url = `https://guudle.com/pages/portfolio/${page.slug}.html`;
  const meta = PAGE_META[page.slug] || { technologies: ['HTML5', 'CSS3', 'JavaScript'], related: [] };
  const features = page.features.map((f) => `<li><i class="fas fa-check" aria-hidden="true"></i><span>${f}</span></li>`).join('');
  const technologies = meta.technologies.map((t) => `<li>${t}</li>`).join('');
  const related = meta.related.map((item) => `<a class="pf-related__card" href="${item.href}"><strong>${item.name}</strong><span>View service</span></a>`).join('');
  const shot = `../../assets/images/portfolio/${page.slug}-dashboard.png`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="author" content="Guudle IT Solutions">
  <meta name="description" content="${page.description}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${page.title} | Guudle IT Solutions">
  <meta property="og:description" content="${page.description}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="https://guudle.com/assets/images/portfolio/${page.slug}-dashboard.png">
  <title>${page.title} | Guudle IT Solutions</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="../../assets/js/tailwind-config.js"></script>
  <link rel="stylesheet" href="../../assets/css/styles.css">
  <link rel="stylesheet" href="../../assets/css/service-landing-shared.css">
  <link rel="stylesheet" href="../../assets/css/svc-landing.css">
  <link rel="stylesheet" href="../../assets/css/site-unified.css">
  <link rel="stylesheet" href="../../assets/css/home.css">
  <link rel="stylesheet" href="../../assets/css/svc-corpox.css">
  <link rel="stylesheet" href="../../assets/css/our-work.css">
  <link rel="stylesheet" href="../../assets/css/portfolio-showcase.css">
  <link rel="stylesheet" href="../../assets/css/portfolio-dashboards.css">
  <link rel="stylesheet" href="../../assets/css/enterprise-system.css">
  <link rel="stylesheet" href="../../assets/css/aqua-white.css">
  <script type="application/ld+json">
  {"@context":"https://schema.org","@graph":[
    {"@type":"Article","headline":"${page.title}","description":"${page.description}","author":{"@type":"Organization","name":"Guudle IT Solutions"},"publisher":{"@type":"Organization","name":"Guudle IT Solutions","url":"https://guudle.com"},"url":"${url}"},
    {"@type":"BreadcrumbList","itemListElement":[
      {"@type":"ListItem","position":1,"name":"Home","item":"https://guudle.com/"},
      {"@type":"ListItem","position":2,"name":"Portfolio","item":"https://guudle.com/pages/our-work.html"},
      {"@type":"ListItem","position":3,"name":"${page.title}","item":"${url}"}
    ]}
  ]}
  </script>
</head>
<body class="slp-page scroll-smooth antialiased guudle-site overflow-x-hidden home-premium svc-corpox-page ow-page pf-page">
  <a href="#main" class="skip-link">Skip to main content</a>
  <div id="header-placeholder"></div>
  <main id="main">
    <section class="pf-hero">
      <div class="pf-hero__inner">
        <nav class="pf-crumb" aria-label="Breadcrumb">
          <a href="../../index.html">Home</a><span>/</span>
          <a href="../our-work.html">Portfolio</a><span>/</span>
          <span>${page.title}</span>
        </nav>
        <div class="pf-pills">
          <span class="pf-pill">${page.category}</span>
          <span class="pf-pill">Product showcase</span>
          <span class="pf-pill">Demonstration interface</span>
        </div>
        <h1 class="font-display">${page.title}</h1>
        <p>${page.overview}</p>
        <div class="pf-hero__actions">
          <a class="ow-btn ow-btn--primary" href="../contact.html#contact-inquiry">Start Your Project</a>
          <a class="ow-btn ow-btn--ghost" href="../our-work.html">Back to Portfolio</a>
        </div>
      </div>
    </section>
    <section class="pf-section pf-section--white" id="overview">
      <div class="pf-wrap">
        <p class="pf-kicker">Overview</p>
        <h2 class="font-display">What this showcase presents</h2>
        <p class="pf-lead">${page.overview}</p>
        <p class="pf-note">Dashboard figures, names, and statuses on this page are fictional demonstration data for interface presentation. They are not client results or live operational records.</p>
      </div>
    </section>
    <section class="pf-section" id="dash">
      <div class="pf-wrap">
        <p class="pf-kicker">Product visual</p>
        <h2 class="font-display">Demonstration interface</h2>
        <div class="pf-stage">${bodyVisual}</div>
      </div>
    </section>
    <section class="pf-section pf-section--white" id="features">
      <div class="pf-wrap">
        <p class="pf-kicker">Capabilities</p>
        <h2 class="font-display">Key features</h2>
        <ul class="pf-features">${features}</ul>
      </div>
    </section>
    <section class="pf-section" id="technologies">
      <div class="pf-wrap">
        <p class="pf-kicker">Technologies</p>
        <h2 class="font-display">Relevant stack for this showcase</h2>
        <p class="pf-lead">These items match the described functionality of this demonstration platform. They are not a claim that every Guudle technology was used on every completed project.</p>
        <ul class="pf-tech">${technologies}</ul>
      </div>
    </section>
    <section class="pf-section pf-section--white" id="responsive">
      <div class="pf-wrap">
        <p class="pf-kicker">Responsive experience</p>
        <h2 class="font-display">Desktop, laptop, tablet, and mobile</h2>
        <p class="pf-lead">The same platform is presented across common screen sizes so operations, administration, and field use stay readable on each device.</p>
        <div class="pf-devices">
          <figure class="pf-device pf-device--desktop">
            <div class="pf-device__frame"><img src="${shot}" alt="${page.title} desktop demonstration interface" width="1440" height="900" loading="lazy" decoding="async"></div>
            <figcaption>Desktop</figcaption>
          </figure>
          <figure class="pf-device pf-device--laptop">
            <div class="pf-device__frame"><img src="${shot}" alt="${page.title} laptop demonstration interface" width="1280" height="800" loading="lazy" decoding="async"></div>
            <figcaption>Laptop</figcaption>
          </figure>
          <figure class="pf-device pf-device--tablet">
            <div class="pf-device__frame"><img src="${shot}" alt="${page.title} tablet demonstration interface" width="834" height="1112" loading="lazy" decoding="async"></div>
            <figcaption>Tablet</figcaption>
          </figure>
          <figure class="pf-device pf-device--mobile">
            <div class="pf-device__frame"><img src="${shot}" alt="${page.title} mobile demonstration interface" width="390" height="844" loading="lazy" decoding="async"></div>
            <figcaption>Mobile</figcaption>
          </figure>
        </div>
      </div>
    </section>
    <section class="pf-section" id="related-services">
      <div class="pf-wrap">
        <p class="pf-kicker">Related services</p>
        <h2 class="font-display">Services that support this platform</h2>
        <div class="pf-related">${related}</div>
      </div>
    </section>
    <section class="pf-cta">
      <h2 class="font-display">Ready to Build Your Digital Platform?</h2>
      <p>Guudle IT Solutions can design, develop and implement tailored software solutions around your operations, users, and delivery goals.</p>
      <div class="pf-cta__actions">
        <a class="ow-btn ow-btn--primary" href="../contact.html#contact-inquiry">Start Your Project</a>
      </div>
    </section>
  </main>
  <div id="footer-placeholder"></div>
  <div id="chatbot-placeholder"></div>
  <script src="../../assets/js/mega-menu-webdev-data.js"></script>
  <script src="../../assets/js/mega-menu-data.js"></script>
  <script src="../../assets/js/mega-menu-render.js"></script>
  <script src="../../assets/js/components.js"></script>
  <script src="../../assets/js/main.js"></script>
</body>
</html>`;
}

const taxiVisual = `
  <div class="pf-taxi-grid">
    <div>
      <p class="pf-kicker">Passenger app</p>
      <div class="pf-phone">
        <div class="txx-app">
          <h4>GUUDLE TAXI</h4>
          <p>Demo rider · signed in</p>
          <p>Location · Demo City centre</p>
          <p>Pickup · Demo Street</p>
          <p>Destination · Harbour Demo</p>
          <div class="txx-fare">Estimate · £12.40 · 14 min</div>
          <p>Ride status · Driver arriving</p>
          <p>Payment · Demo card · trip history</p>
          <p>Rating · notifications · support</p>
          <div class="txx-btn">Confirm booking</div>
        </div>
      </div>
    </div>
    <div>
      <p class="pf-kicker">Driver app</p>
      <div class="pf-phone">
        <div class="txx-app txx-driver">
          <h4>DRIVER DESK</h4>
          <p>Verified demo driver</p>
          <p>Status · Available</p>
          <div class="txx-fare">New request · 1.2 km · £11.80</div>
          <p>Passenger · Demo rider A</p>
          <p>Navigation · Harbour Demo</p>
          <p>Today · 7 demo trips · £86.40</p>
          <p>Rating · 4.9 · trip history</p>
          <div class="txx-btn">Accept ride</div>
        </div>
      </div>
    </div>
  </div>
  <div class="pf-stage" style="margin-top:1.4rem">
    <div class="dash txx" role="img" aria-label="Taxi admin dashboard with live ride monitoring map">
      <div class="txx-admin">
        <aside class="txx-side">
          <strong>GUUDLE TAXI ADMIN</strong>
          <span>Fleet</span><span>Drivers</span><span>Passengers</span>
          <span>Bookings</span><span>Live rides</span><span>Fares</span><span>Support</span>
        </aside>
        <div class="txx-main">
          <div class="txx-kpis">
            <div class="txx-kpi"><b>32</b>Cars online</div>
            <div class="txx-kpi"><b>11</b>Live rides</div>
            <div class="txx-kpi"><b>4</b>Open tickets</div>
            <div class="txx-kpi"><b>£1.8k</b>Demo fares</div>
          </div>
          <div class="txx-map" aria-hidden="true">
            <div class="txx-car" style="left:18%;top:30%"></div>
            <div class="txx-car" style="left:44%;top:52%"></div>
            <div class="txx-car" style="left:63%;top:24%"></div>
            <div class="txx-car" style="left:71%;top:66%"></div>
            <div class="txx-car" style="left:29%;top:70%"></div>
          </div>
        </div>
      </div>
    </div>
  </div>`;

const dir = path.join(__dirname, '..', 'pages', 'portfolio');
fs.mkdirSync(dir, { recursive: true });

for (const page of pages) {
  fs.writeFileSync(path.join(dir, `${page.slug}.html`), shell(page, page.visual));
}
fs.writeFileSync(path.join(dir, `${taxi.slug}.html`), shell(taxi, taxiVisual));

const redirects = [...pages, taxi];
const caseDir = path.join(__dirname, '..', 'pages', 'case-studies');
for (const page of redirects) {
  const target = `../portfolio/${page.slug}.html`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="refresh" content="0; url=${target}">
  <link rel="canonical" href="https://guudle.com/pages/portfolio/${page.slug}.html">
  <title>${page.title} | Guudle IT Solutions</title>
  <meta name="robots" content="noindex, follow">
  <script>location.replace('${target}');</script>
</head>
<body>
  <p>This showcase has moved to <a href="${target}">${page.title}</a>.</p>
</body>
</html>`;
  fs.writeFileSync(path.join(caseDir, `${page.oldId}.html`), html);
}

const prettyRoot = path.join(__dirname, '..', 'portfolio');
fs.mkdirSync(prettyRoot, { recursive: true });
fs.writeFileSync(path.join(prettyRoot, 'index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="0; url=../pages/our-work.html">
  <link rel="canonical" href="https://guudle.com/pages/our-work.html">
  <title>Our Work | Guudle IT Solutions</title>
  <script>location.replace('../pages/our-work.html');</script>
</head>
<body>
  <p>Portfolio listings are on <a href="../pages/our-work.html">Our Work</a>.</p>
</body>
</html>`);
for (const page of redirects) {
  const slugDir = path.join(prettyRoot, page.slug);
  fs.mkdirSync(slugDir, { recursive: true });
  const target = `../../pages/portfolio/${page.slug}.html`;
  fs.writeFileSync(path.join(slugDir, 'index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="0; url=${target}">
  <link rel="canonical" href="https://guudle.com/pages/portfolio/${page.slug}.html">
  <title>${page.title} | Guudle IT Solutions</title>
  <script>location.replace('${target}');</script>
</head>
<body>
  <p>Open the <a href="${target}">${page.title}</a> showcase.</p>
</body>
</html>`);
}

console.log('Wrote', pages.length + 1, 'portfolio showcases, redirects, and pretty URLs');
