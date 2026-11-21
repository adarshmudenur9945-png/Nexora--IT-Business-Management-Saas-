# Nexora – Minimum Viable Product (MVP)

**Document version:** 1.0  
**Purpose:** Define the smallest useful release of Nexora for a pilot with small website development agencies.

## 1\. MVP objective

Deliver a working web application that lets a small IT agency manage clients, projects, employees and tasks, invoices and payments, expenses, and a basic business dashboard without relying on multiple spreadsheets.

## 2\. Target user

A small website development agency with an owner/administrator, one or more project managers, and developers.

## 3\. MVP modules

### 3.1 Authentication and company workspace

**Must have**

* Sign up, sign in, sign out, and password reset.
* Create one company workspace during onboarding.
* Invite or add users to that workspace.
* Roles: Admin/Owner, Project Manager, Employee.
* Every business record belongs to a company workspace.

**Acceptance**

* A user can access only workspaces they belong to.
* A user cannot read or change another company's records.

### 3.2 Client management

**Must have**

* Add, view, edit, archive, and search clients.
* Fields: client name, organization, email, phone, address, notes, status.
* Client detail page shows linked projects and invoices.

**Acceptance**

* A client can be created and edited.
* Search returns matching clients within the current company only.

### 3.3 Project management

**Must have**

* Create, edit, view, and archive projects.
* Link each project to one client.
* Fields: project name, description, budget, start date, due date, project manager, status.
* Statuses: Planned, In Progress, On Hold, Completed, Cancelled.
* Project detail page lists its tasks.

**Acceptance**

* A project cannot be saved without a valid client and required project name.
* Overdue projects are visibly identified when the due date has passed and the project is not completed or cancelled.

### 3.4 Employee and task management

**Must have**

* Add/invite team members and assign a role.
* Create tasks linked to a project.
* Assign a task to an employee.
* Fields: title, description, assignee, priority, due date, status.
* Statuses: To Do, In Progress, In Review, Completed.
* Employee view lists their assigned tasks.

**Acceptance**

* Employees can view and update permitted task fields.
* Employees cannot access administrative or financial records unless granted permission.

### 3.5 Invoice and payment management

**Must have**

* Create an invoice linked to a client; project link is optional.
* Add invoice line items with description, quantity, and unit price.
* Calculate subtotal, discount, tax, and total using defined rules.
* Record payments with date, amount, method, and reference/notes.
* Display paid amount and outstanding balance.
* Statuses: Draft, Sent, Partially Paid, Paid, Overdue, Cancelled.

**Acceptance**

* Outstanding balance equals invoice total minus valid recorded payments.
* Payments cannot exceed the outstanding balance unless an explicit credit/overpayment workflow is designed.
* Only authorized roles can create or edit invoices and payments.
* MVP records payments; it does not itself transfer money.

### 3.6 Expense management

**Must have**

* Add, edit, view, and delete or void expenses (prefer void/audit approach for production).
* Fields: title, category, amount, date, vendor/payee, payment method, notes.
* Categories include Salaries, Office Rent, Internet, Software Subscriptions, Hosting, Travel, Other.
* Filter by date and category.

**Acceptance**

* Amount must be greater than zero.
* Expense totals match the records returned by the selected filters.

### 3.7 Business dashboard

**Must have**

* Summary cards: total clients, active projects, open tasks, overdue tasks, invoices issued, outstanding payments, and expenses.
* Date range filter for financial summaries.
* Recent projects and recent activity.
* Links from dashboard metrics to filtered records.

**Acceptance**

* Dashboard values are derived from database records, not hard-coded sample numbers.
* Labels distinguish invoices issued from payments received and outstanding balances.

## 4\. MVP navigation

* Dashboard
* Clients
* Projects
* Tasks
* Team
* Invoices
* Expenses
* Settings

## 5\. Roles and permissions – initial proposal

|Action|Owner/Admin|Project Manager|Employee|
|-|-|-|-|
|Manage company settings|Yes|No|No|
|Manage team members|Yes|Limited/view|No|
|Manage all clients|Yes|Yes|View assigned project clients only|
|Create/manage projects|Yes|Yes|View assigned projects|
|Create/assign tasks|Yes|Yes|No|
|Update assigned tasks|Yes|Yes|Yes|
|View invoices/payments|Yes|Optional permission|No|
|Create invoices/record payments|Yes|Optional permission|No|
|Manage expenses|Yes|Optional permission|No|
|View business dashboard|Yes|Operational view|Personal task view|

Final permissions should be implemented and tested on the server/database, not just hidden in the user interface.

## 6\. Not included in MVP

* AI chatbot or AI-generated business advice.
* Time tracking and attendance.
* Payroll.
* Full accounting, GST filing, or tax advice.
* Payment gateway integration.
* Client login portal.
* Automated WhatsApp messages.
* Advanced forecasting.
* Complex approval workflows.
* Mobile native applications.

## 7\. Suggested build order

1. Create project repository and React application.
2. Configure Supabase project and PostgreSQL schema.
3. Implement authentication and company workspace isolation.
4. Implement roles and permissions.
5. Build client management.
6. Build project management.
7. Build employee and task management.
8. Build invoices and payment recording.
9. Build expense management.
10. Build dashboard summaries.
11. Test validation, permissions, calculations, and tenant isolation.
12. Deploy a pilot version and collect feedback.

## 8\. Pilot test scenarios

* Owner creates a company and adds a client.
* Owner creates a project for that client.
* Project manager assigns tasks to employees.
* Employee updates an assigned task.
* Authorized user creates an invoice and records a partial payment.
* Owner records an expense.
* Dashboard displays correct project, invoice, payment, and expense summaries.
* A user from a second company cannot access the first company's records.

## 9\. MVP success definition

The MVP is successful when a pilot agency can use DevFlow for one real project lifecycle—from adding a client through project delivery and invoicing—and can accurately review its outstanding payments and recorded expenses.

