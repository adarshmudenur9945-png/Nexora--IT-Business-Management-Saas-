# NEXORA — IT Business Management SaaS
https://nexora-it-business-management-saas-gamma.vercel.app/

> **Tagline:** One Platform. Complete Business Control.  
> **Target Audience:** Small IT companies, website development agencies, custom software engineering studios.

---

## 1. Project Overview

Nexora is a production-grade, multi-tenant SaaS web platform designed to centralize and replace fragmented spreadsheets for small IT companies and web agencies. It unites client records, project delivery, employee tasks, milestone invoicing, payments, and overhead expense tracking into one cohesive operational cockpit.

---

## 2. Core Modules Implemented

### Module 1 — Client Management
- Full CRUD operations with validation and archive/restore support.
- Stores organization, contact name, email, phone, address, and notes.
- Deduplication check (prevents duplicate email/organization within a company).
- Comprehensive Client Details modal displaying all linked projects and invoices with real-time financial balances.

### Module 2 — Project Management
- Interactive Grid and Table view modes.
- Stores project name, client link, budget, start & target due dates, project manager, status (`Planned`, `In Progress`, `On Hold`, `Completed`, `Cancelled`), and progress percentage.
- Visible highlight for overdue projects.
- Project Details modal listing all linked tasks and progress breakdown.

### Module 3 — Employee & Task Management
- Team directory with role assignment (`Owner / Admin`, `Project Manager`, `Employee / Dev`).
- Dual Kanban Board & List view modes for tasks.
- Filters by project, assignee, priority (`Low`, `Medium`, `High`, `Urgent`), status (`To Do`, `In Progress`, `In Review`, `Completed`), and due date.
- Dedicated "Assigned to Me" and "Unassigned" filters.
- **Work Notes Feed:** Employees can log engineering status updates and progress notes directly on any task.

### Module 4 — Invoice & Payment Management
- Itemized invoicing with dynamic line item addition (description, quantity, unit price).
- Automated mathematical engine calculating subtotal, discount, 18% GST (or custom tax), and total balance.
- Statuses: `Draft`, `Sent`, `Partially Paid`, `Paid`, `Overdue`, `Cancelled`.
- **Financial Rule Enforcement:** Outstanding Balance = Invoice Total − Valid Recorded Payments. Payments cannot exceed outstanding balance.
- Tax Invoice preview with agency header, GSTIN, client details, line items, and print capabilities.

### Module 5 — Expense Management
- Categorized expense logging: `Salaries`, `Office Rent`, `Internet`, `Software Subscriptions`, `Hosting`, `Travel`, `Other`.
- Date range filtering (`All`, `This Month`, `Last Month`) and category breakdown.
- Audit voiding mechanism to archive records without destroying historical balance sheets.

### Module 6 — Business Dashboard
- Executive KPI summary cards: Total Clients, Active Projects, Open Tasks, Overdue Tasks (highlighted), Invoices Issued, Payments Received (Cash In), Outstanding Receivables, and Expenses.
- Zero mock numbers: Every metric is calculated dynamically from actual database records.
- Invoices issued are strictly distinguished from actual cash collected.
- Interactive Monthly Operating Cashflow chart (Cash collected vs Expenses).
- Project portfolio health and task distribution charts.
- Recent activities audit trail and clickable metric cards navigating to filtered records.

---

## 3. Architecture & Multi-Tenancy (RBAC)

### User Personas & Permissions
1. **Owner / Admin:** Full system access, company profile editing, team management, invoicing, expenses, and executive financial dashboard.
2. **Project Manager:** Project and task allocation, client management, delivery progress, limited financial viewing.
3. **Employee / Developer:** Assigned projects, assigned tasks, status updating, work note logging. No access to financial and billing records.

### Live Role Persona Switcher
In the bottom of the left sidebar, click **Owner**, **PM**, or **Dev** to instantly simulate and test how the interface and permissions adapt for each persona.

### Multi-Tenant Isolation
Two pre-seeded workspaces are included:
- **Acrobyte Digital Studios** (Primary active company)
- **Vertex Cloud Labs** (Secondary isolated company)
Switch workspaces in the sidebar or via Settings to verify that client, project, task, and invoice data remain 100% isolated.

---

## 4. Supabase PostgreSQL Database Setup

Complete SQL migration scripts are located in `/supabase/migrations/`:
- `001_initial_schema.sql`: Tables, UUIDs, foreign keys, constraints, and indexes.
- `002_rls_policies.sql`: Row Level Security (RLS) policies enforcing company workspace isolation and role-based permissions.

To apply to your Supabase project:
1. Open your Supabase Dashboard: `https://supabase.com/dashboard/project/kwsrvqaeyqvvhazvmnqb/sql/new`
2. Open `/supabase/migrations/003_complete_supabase_setup.sql` (or click "Copy Migration SQL Script" in the Settings > Supabase tab in the web UI).
3. Paste into the Supabase SQL Editor and click **Run**.
4. Click **"Push All Workspace Data to Supabase"** in the app to populate your cloud database immediately!

---

## 5. Supabase Backend Connection Details

- **Project URL:** `https://kwsrvqaeyqvvhazvmnqb.supabase.co`
- **Publishable Key:** `sb_publishable_-8ylPkR5fhmgbdiWneXb8A_2TauJI_J`
- **Automatic Cloud Replication:** Every client, project, sprint task, invoice, payment, and expense created in the UI is automatically pushed and stored in your Supabase PostgreSQL database tables.
- **Boot Hydration:** The application automatically pulls latest records from Supabase on launch.

---

## 6. Development & Verification

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Built with **React 19**, **Vite**, **TypeScript**, **@supabase/supabase-js**, and **Tailwind CSS**.
