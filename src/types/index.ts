export type UserRole = 'owner' | 'project_manager' | 'employee';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  phone?: string;
  designation?: string;
  companyId: string;
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  tagline?: string;
  email: string;
  phone: string;
  address: string;
  currency: string; // e.g. 'INR', 'USD', 'EUR', 'GBP'
  currencySymbol: string; // e.g. '₹', '$', '€', '£'
  taxNumber?: string; // e.g. GSTIN
  createdAt: string;
  ownerId: string;
}

export interface CompanyMember {
  id: string;
  companyId: string;
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  designation: string;
  status: 'active' | 'invited' | 'inactive';
  joinedAt: string;
  avatarColor?: string;
}

export type ClientStatus = 'active' | 'inactive' | 'archived';

export interface Client {
  id: string;
  companyId: string;
  name: string;
  organization: string;
  email: string;
  phone: string;
  address: string;
  notes?: string;
  status: ClientStatus;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus = 'Planned' | 'In Progress' | 'On Hold' | 'Completed' | 'Cancelled';

export interface Project {
  id: string;
  companyId: string;
  clientId: string;
  name: string;
  description: string;
  budget: number;
  startDate: string;
  dueDate: string;
  managerId: string; // user ID / member ID
  status: ProjectStatus;
  progress: number; // 0 - 100
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'To Do' | 'In Progress' | 'In Review' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface TaskWorkNote {
  id: string;
  taskId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface Task {
  id: string;
  companyId: string;
  projectId: string;
  title: string;
  description?: string;
  assigneeId?: string; // member ID
  priority: TaskPriority;
  dueDate: string;
  status: TaskStatus;
  workNotes?: TaskWorkNote[];
  createdAt: string;
  updatedAt: string;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Partially Paid' | 'Paid' | 'Overdue' | 'Cancelled';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Invoice {
  id: string;
  companyId: string;
  clientId: string;
  projectId?: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  currencySymbol: string;
  items: InvoiceItem[];
  subtotal: number;
  discountPercentage: number;
  discountAmount: number;
  taxPercentage: number;
  taxAmount: number;
  total: number;
  status: InvoiceStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentMethod = 'Bank Transfer' | 'UPI' | 'Credit Card' | 'Debit Card' | 'Cash' | 'Cheque';

export interface Payment {
  id: string;
  companyId: string;
  invoiceId: string;
  amount: number;
  paymentDate: string;
  method: PaymentMethod;
  reference?: string;
  notes?: string;
  createdAt: string;
}

export type ExpenseCategory = 
  | 'Salaries'
  | 'Office Rent'
  | 'Internet'
  | 'Software Subscriptions'
  | 'Hosting'
  | 'Travel'
  | 'Other';

export interface Expense {
  id: string;
  companyId: string;
  projectId?: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  expenseDate: string;
  vendor: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  createdAt: string;
  isVoided?: boolean;
}

export interface ActivityLog {
  id: string;
  companyId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  entityType: 'client' | 'project' | 'task' | 'invoice' | 'payment' | 'expense' | 'team';
  entityId: string;
  entityName: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  companyId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'alert';
  read: boolean;
  createdAt: string;
  linkView?: string;
}
