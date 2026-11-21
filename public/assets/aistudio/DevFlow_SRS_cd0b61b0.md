# Nexora – Software Requirements Specification (SRS)

**Document version:** 1.0  
**Product:** Nexora – IT Business Management SaaS  
**Target deployment:** Web application  
**Initial target users:** Small website development agencies

## 1\. Introduction

### 1.1 Purpose

This document defines the functional and non-functional software requirements for Nexora. It is intended for the project owner, developers, testers, and reviewers.

### 1.2 Scope

Nexora is a multi-tenant SaaS web application for small IT agencies. It supports client management, project management, employee and task management, invoice and payment management, expense management, and a business dashboard.

### 1.3 Definitions

* **Tenant / company workspace:** A customer's isolated organization space in Nexora.
* **Admin/Owner:** User who controls company settings and has broad access.
* **Project Manager:** User responsible for projects and task allocation.
* **Employee:** User who works on assigned tasks.
* **Invoice:** A request for payment issued by an agency to a client.
* **Payment record:** A record that money was received; it is not proof that Nexora processed the transfer.
* **MVP:** Minimum Viable Product, the first useful release.

## 2\. Overall description

### 2.1 Product perspective

Nexora is a browser-based SaaS application. A suggested implementation is React with Tailwind CSS for the frontend and Supabase/PostgreSQL for authentication and data storage. Vercel may be used for deployment. These are proposed technologies and may be changed.

### 2.2 User classes

* Owner/Admin
* Project Manager
* Employee
* Optional Finance user in a later release

### 2.3 Operating environment

* Current desktop and mobile web browsers.
* Internet connection required.
* Hosted frontend and managed backend/database.
* Responsive layout for common screen sizes.

### 2.4 Design constraints

* All tenant-owned records must be associated with a company workspace.
* Access control must be enforced by backend/database policies, not only frontend logic.
* Monetary calculations must use a consistent decimal/currency representation; avoid floating-point rounding errors for financial values.
* Secrets and API keys must not be exposed in frontend code.
* The first release should avoid unnecessary integrations.

### 2.5 Assumptions

* Users have valid email addresses.
* An agency has one workspace in the initial onboarding flow; multiple workspaces per user may be added later.
* The initial currency can be configured, with INR as a likely default for the first target market.
* Tax rules are configurable or explicitly entered and must be reviewed before production use.

## 3\. Functional requirements

### 3.1 Authentication and company workspace

**FR-AUTH-01:** The system shall allow a user to register with an email address and password.  
**FR-AUTH-02:** The system shall allow registered users to sign in and sign out.  
**FR-AUTH-03:** The system shall provide a password-reset flow.  
**FR-AUTH-04:** The system shall allow an authorized owner to create and configure a company workspace.  
**FR-AUTH-05:** The system shall allow an owner to invite or add users to the same workspace.  
**FR-AUTH-06:** The system shall assign each workspace member a role.  
**FR-AUTH-07:** The system shall prevent a user from accessing a workspace unless the user is an authorized member.

### 3.2 Client management

**FR-CLI-01:** The system shall allow authorized users to create a client record.  
**FR-CLI-02:** The system shall store client name, organization, email, phone, address, notes, status, and workspace identifier.  
**FR-CLI-03:** The system shall allow authorized users to view and update client records.  
**FR-CLI-04:** The system shall allow users with appropriate permission to archive a client.  
**FR-CLI-05:** The system shall support searching and filtering clients within the current workspace.  
**FR-CLI-06:** The client detail view shall show related projects and invoices.

### 3.3 Project management

**FR-PRJ-01:** The system shall allow authorized users to create a project.  
**FR-PRJ-02:** Each project shall be linked to a client in the same workspace.  
**FR-PRJ-03:** The system shall store project name, description, budget, start date, due date, manager, status, and workspace identifier.  
**FR-PRJ-04:** The system shall support Planned, In Progress, On Hold, Completed, and Cancelled statuses.  
**FR-PRJ-05:** The system shall allow authorized users to update project details and status.  
**FR-PRJ-06:** The system shall display project tasks and progress.  
**FR-PRJ-07:** The system shall identify projects whose due dates have passed and which are not Completed or Cancelled.

### 3.4 Employee and task management

**FR-TEAM-01:** The system shall allow an owner to invite or add employees to the workspace.  
**FR-TEAM-02:** The system shall store employee name, work email, role, and active status.  
**FR-TEAM-03:** The system shall allow authorized users to create a task under a project.  
**FR-TEAM-04:** Each task shall belong to a project in the same workspace.  
**FR-TEAM-05:** The system shall store task title, description, assignee, priority, due date, status, and workspace identifier.  
**FR-TEAM-06:** The system shall support To Do, In Progress, In Review, and Completed statuses.  
**FR-TEAM-07:** Employees shall be able to view their assigned tasks.  
**FR-TEAM-08:** Employees shall be able to update permitted fields and task status for tasks assigned to them.  
**FR-TEAM-09:** Authorized managers shall be able to assign and reassign tasks.  
**FR-TEAM-10:** The system shall provide filters for assignee, project, status, priority, and due date.

### 3.5 Invoice and payment management

**FR-INV-01:** The system shall allow authorized users to create an invoice for a client in the same workspace.  
**FR-INV-02:** An invoice may optionally be associated with a project.  
**FR-INV-03:** The system shall store invoice number, issue date, due date, currency, line items, subtotal, discount, tax, total, status, and workspace identifier.  
**FR-INV-04:** Each line item shall include a description, quantity, and unit price.  
**FR-INV-05:** The system shall calculate line totals and invoice totals using a defined rounding rule.  
**FR-INV-06:** The system shall support Draft, Sent, Partially Paid, Paid, Overdue, and Cancelled statuses.  
**FR-INV-07:** The system shall allow authorized users to record a payment with amount, date, method, and reference or notes.  
**FR-INV-08:** The system shall calculate paid amount and outstanding balance from valid payment records.  
**FR-INV-09:** The system shall prevent invalid payment amounts and handle overpayment according to a defined business rule.  
**FR-INV-10:** The system shall show invoices filtered by client, project, status, and date.  
**FR-INV-11:** The system shall distinguish invoice issuance from money actually received.  
**FR-INV-12:** The system shall not claim to process payments unless a payment gateway is integrated.

### 3.6 Expense management

**FR-EXP-01:** The system shall allow authorized users to create an expense record.  
**FR-EXP-02:** The system shall store title, category, amount, date, vendor/payee, payment method, notes, optional project, and workspace identifier.  
**FR-EXP-03:** The system shall require the expense amount to be greater than zero.  
**FR-EXP-04:** The system shall support categories including Salaries, Office Rent, Internet, Software Subscriptions, Hosting, Travel, and Other.  
**FR-EXP-05:** The system shall allow authorized users to update, void, or delete expense records according to the audit policy.  
**FR-EXP-06:** The system shall filter expenses by date, category, and project.  
**FR-EXP-07:** The system shall calculate expense totals for a selected period.

### 3.7 Business dashboard

**FR-DASH-01:** The system shall provide a dashboard for authorized users.  
**FR-DASH-02:** The dashboard shall show total clients and active projects.  
**FR-DASH-03:** The dashboard shall show tasks grouped by status and identify overdue tasks.  
**FR-DASH-04:** The dashboard shall show invoice totals, payments received, and outstanding balances as separate metrics.  
**FR-DASH-05:** The dashboard shall show expenses for a selected date range.  
**FR-DASH-06:** The dashboard shall show recent projects and recent activity.  
**FR-DASH-07:** Dashboard metrics shall be calculated from stored records and filtered to the user's authorized workspace.  
**FR-DASH-08:** The dashboard shall allow users to navigate from summary metrics to relevant filtered records.

## 4\. External interface requirements

### 4.1 User interface

* Provide a consistent navigation menu for Dashboard, Clients, Projects, Tasks, Team, Invoices, Expenses, and Settings.
* Provide forms with labels, required-field indicators, validation messages, and save/cancel actions.
* Provide tables with search, filters, sorting, and pagination where needed.
* Provide clear empty states, loading states, success messages, and error messages.
* Use responsive layouts for desktop and mobile browsers.

### 4.2 Software interfaces

* Authentication and database services may be provided by Supabase.
* PostgreSQL stores application records.
* Optional Gemini API integration may be added in a later release for natural-language summaries; it is not required for the MVP.
* Optional email service may be integrated for invitations and reminders in a later release.

### 4.3 Communication interfaces

* All client-server communication shall use HTTPS in production.
* API requests shall validate authentication and authorization.
* Sensitive configuration values shall be stored in server-side environment variables or managed secrets.

## 5\. Data requirements

### 5.1 Proposed entities and fields

|Entity|Important fields|
|-|-|
|companies|id, name, email, phone, address, created\_at|
|profiles|id, full\_name, email, created\_at|
|company\_members|id, company\_id, user\_id, role, status|
|clients|id, company\_id, name, organization, email, phone, address, notes, status|
|projects|id, company\_id, client\_id, name, description, budget, start\_date, due\_date, manager\_id, status|
|tasks|id, company\_id, project\_id, title, description, assignee\_id, priority, due\_date, status|
|invoices|id, company\_id, client\_id, project\_id, invoice\_number, issue\_date, due\_date, currency, subtotal, discount, tax, total, status|
|invoice\_items|id, invoice\_id, description, quantity, unit\_price, line\_total|
|payments|id, company\_id, invoice\_id, amount, payment\_date, method, reference, notes|
|expenses|id, company\_id, project\_id, title, category, amount, expense\_date, vendor, payment\_method, notes|

### 5.2 Data integrity

* Use primary keys and foreign keys.
* Ensure linked records belong to the same company.
* Use database constraints for required fields and valid amounts.
* Use transactions when creating invoices with line items or recording payments.
* Store timestamps consistently.
* Define soft deletion or archival behavior for records that must remain in financial history.

## 6\. Role-based access requirements

|Capability|Owner/Admin|Project Manager|Employee|
|-|-|-|-|
|Company settings and membership|Full|No|No|
|Client records|Full|Manage|Limited to assigned project context|
|Projects|Full|Manage assigned/authorized projects|View assigned projects|
|Tasks|Full|Create and assign|View/update assigned tasks|
|Invoices and payments|Full|Optional permission|No by default|
|Expenses|Full|Optional permission|No by default|
|Business dashboard|Full|Operational summary|Personal task summary|

Permissions must be enforced in backend/database policies. The UI alone is not a security boundary.

## 7\. Non-functional requirements

### 7.1 Security

* Use a trusted authentication provider or secure password handling.
* Enforce workspace-level access isolation.
* Apply least-privilege role permissions.
* Validate all inputs on the server.
* Protect secrets and API keys.
* Use HTTPS in production.
* Log important administrative and financial actions where feasible.

### 7.2 Performance

* Common list and detail screens should load efficiently under the expected pilot workload.
* Use pagination for large lists.
* Add indexes to commonly filtered fields such as company\_id, client\_id, project\_id, status, and due\_date.
* Avoid loading all tenant records when only a page or summary is needed.

### 7.3 Availability and recovery

* Use a hosting and database service with appropriate backup options.
* Define backup frequency and recovery expectations before production launch.
* Show a useful error when a service is unavailable; do not silently lose user changes.

### 7.4 Usability and accessibility

* Use clear labels and simple business language.
* Keep forms short and group related fields.
* Support keyboard navigation and readable contrast.
* Provide confirmation for destructive actions.

### 7.5 Maintainability

* Separate UI, business logic, and data access.
* Keep environment-specific configuration outside source code.
* Use version control and documented database migrations.
* Include automated tests for permissions and financial calculations.

## 8\. Validation rules

* Required names and titles cannot be blank.
* Email fields must use a valid email format.
* Due dates must be valid dates.
* Budget, invoice amounts, payment amounts, and expenses must be non-negative or positive according to the field's rule.
* Invoice quantity must be greater than zero.
* Payment amount must be greater than zero.
* A payment must reference an invoice in the same company.
* A task assignee must be an active member of the same company.
* A project client must belong to the same company.
* A project manager must be an authorized member of the same company.

## 9\. Error handling

* Display field-level validation messages for invalid input.
* Display a general error when a request fails unexpectedly.
* Do not expose database credentials, stack traces, or secrets to end users.
* Preserve form input when safe to do so after a recoverable error.
* Prevent duplicate submissions for invoice/payment actions where practical.

## 10\. Testing requirements

* Unit tests for invoice totals, payment balances, expense totals, and status transitions.
* Integration tests for client-project-task relationships.
* Authorization tests for each role.
* Tenant-isolation tests using at least two separate company workspaces.
* UI tests for registration, creating clients/projects/tasks, invoice creation, payment recording, and expense entry.
* Dashboard reconciliation tests against known sample records.

## 11\. Deployment and configuration

* Deploy the frontend to a hosting platform such as Vercel.
* Configure Supabase authentication and PostgreSQL.
* Apply database migrations and row-level security policies before enabling real users.
* Configure environment variables securely.
* Use separate development and production environments.
* Verify backups, domain, HTTPS, and error monitoring before launch.

## 12\. Future requirements (not MVP)

* Time tracking and timesheets.
* Client portal.
* Email and calendar integrations.
* Recurring invoices and automated reminders.
* PDF and spreadsheet exports.
* DevFlow subscription management and payment gateway integration.
* AI assistant for questions about authorized company data.
* Advanced analytics and forecasting.

## 13\. Requirements traceability

|Module|PRD / BRD alignment|MVP priority|
|-|-|-|
|Authentication and workspace|Secure multi-company SaaS|Must|
|Client management|BR-01|Must|
|Project management|BR-02, BR-03|Must|
|Employee and task management|BR-04, BR-05|Must|
|Invoice and payment management|BR-06, BR-07|Must|
|Expense management|BR-08|Must|
|Business dashboard|BR-09|Must|
|Role and tenant security|BR-10|Must|

## 14\. Open technical decisions

* Whether users can belong to multiple company workspaces in the first release.
* Whether client spreadsheet import is included in the MVP.
* Invoice numbering format and tax configuration.
* Whether financial records use soft deletion and mandatory audit logs.
* Exact backup, availability, and performance targets.

