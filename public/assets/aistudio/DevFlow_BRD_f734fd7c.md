# Nexora – Business Requirements Document (BRD)

**Document version:** 1.0  
**Business domain:** Small IT services and website development agencies

## 1\. Business purpose

Nexora is intended to help small IT service companies and website development agencies manage their day-to-day operations through one centralized SaaS platform.

## 2\. Business background

Small agencies may maintain client information, project schedules, employee tasks, invoices, payment records, and expenses in separate spreadsheets or applications. This fragmented approach can make it difficult to maintain a reliable view of client work and business performance.

## 3\. Business problem

The business needs a simpler way to:

* Keep client information organized.
* Track projects, deadlines, and delivery status.
* Assign work and understand employee task progress.
* Issue invoices and monitor payments due.
* Record operating expenses.
* Review business activity and financial summaries.

## 4\. Business objectives

1. Reduce dependence on separate spreadsheets for routine agency operations.
2. Improve visibility of client projects and deadlines.
3. Make task ownership and progress clear.
4. Improve invoice and outstanding-payment tracking.
5. Centralize expense records.
6. Provide owners with a useful operational dashboard.
7. Support multiple independent agency customers through a SaaS model.

## 5\. Stakeholders

|Stakeholder|Interest / responsibility|
|-|-|
|Agency owner|Business oversight, users, finances, settings|
|Project manager|Client projects, deadlines, task allocation|
|Employee/developer|Assigned work and task updates|
|Finance/admin staff|Invoices, payments, expenses|
|Nexora product owner|Product scope, roadmap, pricing, support|
|Nexora administrator|Platform operation and customer support|

## 6\. Target market

**Primary target:** Small website development agencies.

**Potential later segments:** Small custom software development companies, freelance development teams, and IT consulting agencies.

The first release should prioritize website development agencies to keep workflows and product scope focused.

## 7\. Business requirements

|ID|Business requirement|Expected business outcome|Priority|
|-|-|-|-|
|BR-01|Maintain centralized client records|Less scattered client information|High|
|BR-02|Link projects to clients|Clear view of work delivered to each client|High|
|BR-03|Track project status and deadlines|Better project visibility|High|
|BR-04|Assign tasks to employees|Clear responsibility for work|High|
|BR-05|Track task progress|Managers can identify blocked or overdue work|High|
|BR-06|Create invoices for client work|Consistent billing records|High|
|BR-07|Record payments and outstanding balances|Better receivables visibility|High|
|BR-08|Record company expenses|Centralized expense history|High|
|BR-09|Present business summaries|Faster management review|High|
|BR-10|Restrict access by company and role|Protect business information|High|
|BR-11|Support data export|Users can retain and review their records|Medium|
|BR-12|Provide notifications|Reduce missed deadlines and payment follow-ups|Medium|

## 8\. Business process

1. Agency owner creates a Nexora workspace.
2. Owner adds team members and assigns roles.
3. Agency adds a client.
4. Agency creates a project linked to that client.
5. Project manager creates tasks and assigns employees.
6. Employees update task progress.
7. Project manager monitors project deadlines and completion.
8. Authorized user creates an invoice for the client.
9. Authorized user records payments received.
10. Owner records company expenses.
11. Owner reviews project and financial summaries on the dashboard.

## 9\. Business rules

* Each agency's information must be separated from other agencies' information.
* Every project must belong to one agency and be linked to a client in that same agency.
* Tasks must belong to a project in the same agency.
* Only authorized users may access financial records.
* Invoice totals must be calculated consistently from line items, discounts, and taxes.
* Outstanding balance is the invoice total minus valid payments recorded against it.
* An invoice is Paid when its outstanding balance is zero; it is Partially Paid when some, but not all, of the amount has been paid.
* Expenses must have a positive amount and a recorded date.
* Dashboard metrics must be based on stored records and clearly identify the period and metric definition.
* Nexora's own subscription fees are separate from the agency's client invoices and operating expenses.

## 10\. Business model

Nexora is planned as a subscription-based SaaS product.

Initial proposed monthly plans for market validation:

|Plan|Proposed price|Intended customer|
|-|-:|-|
|Starter|₹299|Very small teams|
|Growth|₹699|Growing agencies|
|Professional|₹1,499|Larger small agencies|

These prices are hypotheses for customer interviews and pilot testing, not confirmed market rates. Annual billing and feature limits can be defined after validation.

## 11\. Business benefits

* One central place for agency operations.
* Less repeated manual data entry.
* Better visibility of projects and task ownership.
* Easier follow-up on unpaid invoices.
* More organized expense records.
* Faster review of business activity.
* A consistent workspace for owners, managers, and employees.

## 12\. Constraints and considerations

* The first release should be simple and focused.
* Financial calculations must be tested carefully.
* Security and company-level data isolation are essential.
* Invoice and tax requirements may vary by jurisdiction; local compliance must be reviewed before commercial launch.
* Adoption depends on easy onboarding and a clear advantage over existing spreadsheets and tools.
* The product should not be marketed as a complete accounting or payroll system in its first release.

## 13\. Risks and mitigation

|Risk|Possible impact|Mitigation|
|-|-|-|
|Scope becomes too large|Delayed delivery|Build only the agreed MVP|
|Incorrect invoice calculations|Loss of user trust|Automated calculation tests and review|
|Data access between companies|Serious privacy issue|Tenant isolation and security testing|
|Users resist switching|Low adoption|Simple onboarding and import/export|
|Existing tools already meet needs|Low willingness to pay|Interview agencies and test a focused pilot|
|Unclear financial definitions|Misleading dashboard|Define revenue, receipts, receivables, and expenses separately|

## 14\. Business acceptance criteria

The business pilot can be accepted when a target agency can manage a client project from client creation through task completion and invoicing, record payments and expenses, and review accurate summaries. Users must only see information permitted by their company membership and role.

## 15\. Open business decisions

* Confirm the first pilot agency and its workflow.
* Confirm which roles can create invoices and record expenses.
* Confirm invoice numbering, tax, and currency requirements.
* Decide whether client and employee data will be imported from spreadsheets in the MVP.
* Validate proposed subscription prices with potential customers.

