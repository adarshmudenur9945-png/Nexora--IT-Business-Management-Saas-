# Nexora – Product Requirements Document (PRD)

**Document version:** 1.0  
**Product:** Nexora – IT Business Management SaaS  
**Target market:** Small website development agencies and small IT service companies  
**Document status:** Initial project specification

## 1\. Product overview

Nexora is a cloud-based SaaS application that helps small website development agencies manage their business operations in one place. It replaces scattered spreadsheets and disconnected tools with a centralized workspace for client records, projects, employees and tasks, invoices and payments, expenses, and business performance.

## 2\. Problem statement

Small IT agencies may use spreadsheets, email, messaging apps, and separate tools to manage clients, project deadlines, employee work, invoices, payments, and expenses. This can lead to duplicated information, missed deadlines, unclear task ownership, delayed invoices, and difficulty understanding business performance.

## 3\. Product vision

Make day-to-day business management simpler for small IT agencies by providing one easy-to-use platform that connects client work with project delivery and business finances.

## 4\. Goals and success measures

### Product goals

* Centralize client and project information.
* Make project ownership, deadlines, and task status visible.
* Help agencies create invoices and track outstanding payments.
* Record business expenses and present useful financial summaries.
* Give owners a clear dashboard of operational activity.
* Keep the first release simple enough for a small agency to adopt.

### Suggested success measures

* A new agency can complete setup and add its first client and project.
* Users can find a client, project, task, or invoice without searching spreadsheets.
* Project managers can identify overdue and unassigned tasks.
* Owners can see outstanding invoices and recorded expenses.
* Dashboard totals reconcile with the underlying records.
* No user can access another company's private data.

These are proposed acceptance measures; numerical targets should be agreed during testing with pilot agencies.

## 5\. Target users and personas

### Company owner / administrator

Owns the agency account, manages members and business settings, views all company records, and monitors finances and performance.

### Project manager

Manages assigned clients and projects, creates tasks, assigns employees, updates project progress, and follows deadlines.

### Employee / developer

Views assigned projects and tasks, updates task status, and adds work notes. Access to financial and administrative information is restricted unless explicitly granted.

## 6\. Product scope

### In scope for the core product

1. Client management
2. Project management
3. Employee and task management
4. Invoice and payment management
5. Expense management
6. Business dashboard
7. Company registration, authentication, and role-based access
8. Basic search, filtering, and record status management

### Later enhancements

* Time tracking and timesheets
* Email notifications and reminders
* PDF/CSV exports
* Client portal
* Recurring invoices
* Subscription billing for DevFlow itself
* AI business assistant and AI-generated summaries
* Integrations with accounting, calendar, and communication tools

### Out of scope for the first release

* Full payroll processing
* Full accounting or tax filing
* Payment-gateway custody or money transfer
* Source-code hosting or software deployment
* Complex resource planning
* Automated legal or tax advice

## 7\. Main features and requirements

### 7.1 Client management

* Create, view, edit, archive, and search client records.
* Store client name, organization, email, phone, address, notes, and status.
* Display projects and invoices associated with a client.
* Prevent duplicate records where practical by checking email or organization.

### 7.2 Project management

* Create projects and link each project to a client.
* Store project name, description, budget, start date, due date, manager, and status.
* Support statuses such as Planned, In Progress, On Hold, Completed, and Cancelled.
* Display project tasks and progress.
* Highlight overdue projects.

### 7.3 Employee and task management

* Invite or add employees to a company workspace.
* Store employee name, work email, role, and active status.
* Create tasks under a project.
* Assign one responsible employee to a task; allow additional collaborators only if supported by the implementation.
* Store task title, description, priority, due date, assignee, and status.
* Support To Do, In Progress, In Review, and Completed.
* Show each employee their assigned tasks.

### 7.4 Invoice and payment management

* Create an invoice for a client and optionally associate it with a project.
* Store invoice number, issue date, due date, line items, subtotal, tax, discount, and total.
* Support Draft, Sent, Partially Paid, Paid, Overdue, and Cancelled statuses.
* Record one or more payments against an invoice.
* Calculate outstanding balance from invoice total less recorded payments.
* Allow invoice printing or PDF export in a later release.
* Treat payment recording as a record of money received; do not imply that Nexora processes payments unless a payment gateway is integrated.

### 7.5 Expense management

* Record expense title, category, amount, date, vendor/payee, payment method, and notes.
* Support categories such as Salaries, Office Rent, Internet, Software Subscriptions, Hosting, Travel, and Other.
* Filter expenses by date and category.
* Allow an expense to be associated with a project where appropriate.
* Provide totals for selected periods.

### 7.6 Business dashboard

* Display total clients, active projects, tasks by status, overdue tasks, invoice totals, outstanding balances, and expenses for a selected period.
* Show recent activity.
* Provide date filters.
* Distinguish invoiced revenue, payments received, outstanding receivables, and expenses; do not label invoice totals as cash received.
* Calculate profit only when the required revenue and cost definitions are clear. The first release should label any simple difference as an estimate.

## 8\. Key user journeys

### Journey A: Set up an agency

1. Owner registers and verifies their account.
2. Owner creates a company workspace.
3. Owner adds company details.
4. Owner invites employees and assigns roles.
5. Owner adds the first client.

### Journey B: Deliver a client project

1. User creates a client record.
2. Owner or project manager creates a project linked to the client.
3. Project manager creates tasks and assigns employees.
4. Employees update task statuses.
5. Project manager monitors progress and due dates.
6. Project is marked completed when work is accepted.

### Journey C: Invoice and record payment

1. Authorized user creates an invoice for a client.
2. Invoice is saved as Draft and then marked Sent.
3. When money is received, an authorized user records a payment.
4. System recalculates paid amount and outstanding balance.
5. Invoice status updates based on the balance and due date.

### Journey D: Review business performance

1. Owner opens the dashboard.
2. Owner selects a date range.
3. System displays project, invoice, payment, and expense summaries.
4. Owner opens a metric to view the underlying records.

## 9\. Non-functional product expectations

* Simple, responsive interface for desktop and mobile browsers.
* Secure authentication and authorization.
* Company-level data isolation (multi-tenancy).
* Server-side validation for important business rules.
* Reliable backups and recovery procedures.
* Clear error messages and loading states.
* Audit history for important financial and administrative changes where feasible.
* Accessible labels, readable contrast, and keyboard-friendly controls.

## 10\. Assumptions and dependencies

* Initial target customer is a small website development agency.
* The first release is a management and record-keeping product, not a full accounting system.
* Each agency has its own workspace and users.
* The suggested stack is React, Tailwind CSS, Supabase, PostgreSQL, and Vercel. These are implementation choices, not mandatory product requirements.
* Tax rules and invoice formats must be confirmed for the target jurisdiction before production use.

## 11\. Risks

* Users may continue using existing tools unless onboarding and import are easy.
* Incorrect financial calculations can reduce trust.
* Weak tenant isolation can expose one company's data to another.
* Scope expansion can delay delivery.
* Different agencies may follow different project and invoicing workflows.

## 12\. Release approach

* **Release 1:** Authentication, clients, projects, employees/tasks, invoices/payments, expenses, dashboard.
* **Release 2:** Exports, notifications, time tracking, improved reporting.
* **Release 3:** Client portal, integrations, optional AI assistant, and Nexora subscription billing.

## 13\. Acceptance criteria

The product is ready for a pilot when an agency can register, create its workspace, add team members and clients, manage a project and tasks, create an invoice, record a payment and expense, and see consistent dashboard summaries. Tenant isolation and role permissions must pass tests before real customer data is used.

