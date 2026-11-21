import { createClient } from '@supabase/supabase-js';
import { 
  Client, 
  Project, 
  Task, 
  Invoice, 
  Payment, 
  Expense, 
  Company, 
  CompanyMember, 
  ActivityLog 
} from '../types';

export const SUPABASE_URL = 
  import.meta.env.VITE_SUPABASE_URL || 'https://kwsrvqaeyqvvhazvmnqb.supabase.co';

export const SUPABASE_ANON_KEY = 
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_-8ylPkR5fhmgbdiWneXb8A_2TauJI_J';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export interface SupabaseTableStatus {
  connected: boolean;
  error?: string;
  tables: Record<string, boolean>;
  allTablesReady: boolean;
  latencyMs?: number;
}

/**
 * Health check to verify connection to the user's Supabase instance
 */
export async function checkSupabaseHealth(): Promise<SupabaseTableStatus> {
  const startTime = Date.now();
  const tables = [
    'companies',
    'clients',
    'projects',
    'tasks',
    'invoices',
    'payments',
    'expenses',
    'company_members',
    'activity_logs',
  ];

  const tableStatus: Record<string, boolean> = {};

  try {
    // Ping by checking companies table
    const results = await Promise.all(
      tables.map(async (table) => {
        try {
          const { error } = await supabase.from(table).select('id').limit(1);
          // If error code is PGRST205, table does not exist
          return { table, exists: !error || error.code !== 'PGRST205' };
        } catch {
          return { table, exists: false };
        }
      })
    );

    for (const r of results) {
      tableStatus[r.table] = r.exists;
    }

    const allReady = Object.values(tableStatus).every(Boolean);
    const latency = Date.now() - startTime;

    return {
      connected: true,
      tables: tableStatus,
      allTablesReady: allReady,
      latencyMs: latency,
    };
  } catch (err: any) {
    return {
      connected: false,
      error: err.message || 'Failed to connect to Supabase endpoint',
      tables: {},
      allTablesReady: false,
    };
  }
}

/**
 * Service to sync application state with Supabase PostgreSQL tables
 */
export class SupabaseService {
  // Sync individual client
  public static async syncClient(client: Client): Promise<boolean> {
    try {
      const { error } = await supabase.from('clients').upsert({
        id: client.id,
        company_id: client.companyId,
        name: client.name,
        organization: client.organization,
        email: client.email,
        phone: client.phone || null,
        address: client.address || null,
        notes: client.notes || null,
        status: client.status,
        created_at: client.createdAt,
        updated_at: client.updatedAt || new Date().toISOString(),
      });
      if (error) console.warn('[Supabase Sync] clients:', error.message);
      return !error;
    } catch (e) {
      console.warn('[Supabase Sync] Exception on syncClient:', e);
      return false;
    }
  }

  // Delete client
  public static async deleteClient(clientId: string): Promise<void> {
    try {
      await supabase.from('clients').delete().eq('id', clientId);
    } catch (e) {
      console.warn('[Supabase Sync] Exception on deleteClient:', e);
    }
  }

  // Sync individual project
  public static async syncProject(project: Project): Promise<boolean> {
    try {
      const { error } = await supabase.from('projects').upsert({
        id: project.id,
        company_id: project.companyId,
        client_id: project.clientId,
        name: project.name,
        description: project.description || null,
        budget: project.budget,
        start_date: project.startDate,
        due_date: project.dueDate,
        manager_id: project.managerId || null,
        status: project.status,
        progress: project.progress,
        created_at: project.createdAt,
        updated_at: project.updatedAt || new Date().toISOString(),
      });
      if (error) console.warn('[Supabase Sync] projects:', error.message);
      return !error;
    } catch (e) {
      console.warn('[Supabase Sync] Exception on syncProject:', e);
      return false;
    }
  }

  // Sync individual task
  public static async syncTask(task: Task): Promise<boolean> {
    try {
      const { error } = await supabase.from('tasks').upsert({
        id: task.id,
        company_id: task.companyId,
        project_id: task.projectId,
        title: task.title,
        description: task.description || null,
        assignee_id: task.assigneeId || null,
        priority: task.priority,
        due_date: task.dueDate,
        status: task.status,
        created_at: task.createdAt,
        updated_at: task.updatedAt || new Date().toISOString(),
      });
      if (error) console.warn('[Supabase Sync] tasks:', error.message);
      return !error;
    } catch (e) {
      console.warn('[Supabase Sync] Exception on syncTask:', e);
      return false;
    }
  }

  // Delete task
  public static async deleteTask(taskId: string): Promise<void> {
    try {
      await supabase.from('tasks').delete().eq('id', taskId);
    } catch (e) {
      console.warn('[Supabase Sync] Exception on deleteTask:', e);
    }
  }

  // Sync individual invoice
  public static async syncInvoice(invoice: Invoice): Promise<boolean> {
    try {
      const { error } = await supabase.from('invoices').upsert({
        id: invoice.id,
        company_id: invoice.companyId,
        client_id: invoice.clientId,
        project_id: invoice.projectId || null,
        invoice_number: invoice.invoiceNumber,
        issue_date: invoice.issueDate,
        due_date: invoice.dueDate,
        currency: invoice.currency,
        currency_symbol: invoice.currencySymbol,
        subtotal: invoice.subtotal,
        discount_percentage: invoice.discountPercentage,
        discount_amount: invoice.discountAmount,
        tax_percentage: invoice.taxPercentage,
        tax_amount: invoice.taxAmount,
        total: invoice.total,
        status: invoice.status,
        notes: invoice.notes || null,
        items: invoice.items, // JSONB structure
        created_at: invoice.createdAt,
        updated_at: invoice.updatedAt || new Date().toISOString(),
      });
      if (error) console.warn('[Supabase Sync] invoices:', error.message);
      return !error;
    } catch (e) {
      console.warn('[Supabase Sync] Exception on syncInvoice:', e);
      return false;
    }
  }

  // Delete invoice
  public static async deleteInvoice(invoiceId: string): Promise<void> {
    try {
      await supabase.from('invoices').delete().eq('id', invoiceId);
    } catch (e) {
      console.warn('[Supabase Sync] Exception on deleteInvoice:', e);
    }
  }

  // Sync payment
  public static async syncPayment(payment: Payment): Promise<boolean> {
    try {
      const { error } = await supabase.from('payments').upsert({
        id: payment.id,
        company_id: payment.companyId,
        invoice_id: payment.invoiceId,
        amount: payment.amount,
        payment_date: payment.paymentDate,
        method: payment.method,
        reference: payment.reference || null,
        notes: payment.notes || null,
        created_at: payment.createdAt,
      });
      if (error) console.warn('[Supabase Sync] payments:', error.message);
      return !error;
    } catch (e) {
      console.warn('[Supabase Sync] Exception on syncPayment:', e);
      return false;
    }
  }

  // Delete payment
  public static async deletePayment(paymentId: string): Promise<void> {
    try {
      await supabase.from('payments').delete().eq('id', paymentId);
    } catch (e) {
      console.warn('[Supabase Sync] Exception on deletePayment:', e);
    }
  }

  // Sync expense
  public static async syncExpense(expense: Expense): Promise<boolean> {
    try {
      const { error } = await supabase.from('expenses').upsert({
        id: expense.id,
        company_id: expense.companyId,
        project_id: expense.projectId || null,
        title: expense.title,
        category: expense.category,
        amount: expense.amount,
        expense_date: expense.expenseDate,
        vendor: expense.vendor,
        payment_method: expense.paymentMethod,
        notes: expense.notes || null,
        is_voided: expense.isVoided || false,
        created_at: expense.createdAt,
      });
      if (error) console.warn('[Supabase Sync] expenses:', error.message);
      return !error;
    } catch (e) {
      console.warn('[Supabase Sync] Exception on syncExpense:', e);
      return false;
    }
  }

  // Sync activity log
  public static async syncActivity(activity: ActivityLog): Promise<boolean> {
    try {
      const { error } = await supabase.from('activity_logs').upsert({
        id: activity.id,
        company_id: activity.companyId,
        user_id: activity.userId,
        user_name: activity.userName,
        user_role: activity.userRole,
        action: activity.action,
        entity_type: activity.entityType,
        entity_id: activity.entityId,
        entity_name: activity.entityName,
        timestamp: activity.timestamp,
      });
      if (error) console.warn('[Supabase Sync] activity_logs:', error.message);
      return !error;
    } catch (e) {
      console.warn('[Supabase Sync] Exception on syncActivity:', e);
      return false;
    }
  }

  // Sync company
  public static async syncCompany(company: Company): Promise<boolean> {
    try {
      const { error } = await supabase.from('companies').upsert({
        id: company.id,
        name: company.name,
        slug: company.slug,
        tagline: company.tagline || null,
        email: company.email,
        phone: company.phone || null,
        address: company.address || null,
        currency: company.currency,
        currency_symbol: company.currencySymbol,
        tax_number: company.taxNumber || null,
        created_at: company.createdAt,
        updated_at: new Date().toISOString(),
      });
      if (error) console.warn('[Supabase Sync] companies:', error.message);
      return !error;
    } catch (e) {
      console.warn('[Supabase Sync] Exception on syncCompany:', e);
      return false;
    }
  }

  // Sync member
  public static async syncMember(member: CompanyMember): Promise<boolean> {
    try {
      const { error } = await supabase.from('company_members').upsert({
        id: member.id,
        company_id: member.companyId,
        user_id: member.userId,
        name: member.name,
        email: member.email,
        phone: member.phone || null,
        role: member.role,
        designation: member.designation,
        status: member.status,
        joined_at: member.joinedAt,
      });
      if (error) console.warn('[Supabase Sync] company_members:', error.message);
      return !error;
    } catch (e) {
      console.warn('[Supabase Sync] Exception on syncMember:', e);
      return false;
    }
  }

  /**
   * Pushes all current data in local state to Supabase in batches
   */
  public static async pushAllDataToSupabase(state: any): Promise<{ success: boolean; errors: string[] }> {
    const errors: string[] = [];

    try {
      // 1. Companies
      if (state.companies?.length) {
        for (const c of state.companies) {
          const ok = await SupabaseService.syncCompany(c);
          if (!ok) errors.push(`Failed to sync company ${c.name}`);
        }
      }

      // 2. Members
      if (state.members?.length) {
        for (const m of state.members) {
          const ok = await SupabaseService.syncMember(m);
          if (!ok) errors.push(`Failed to sync member ${m.name}`);
        }
      }

      // 3. Clients
      if (state.clients?.length) {
        for (const cl of state.clients) {
          const ok = await SupabaseService.syncClient(cl);
          if (!ok) errors.push(`Failed to sync client ${cl.organization}`);
        }
      }

      // 4. Projects
      if (state.projects?.length) {
        for (const p of state.projects) {
          const ok = await SupabaseService.syncProject(p);
          if (!ok) errors.push(`Failed to sync project ${p.name}`);
        }
      }

      // 5. Tasks
      if (state.tasks?.length) {
        for (const t of state.tasks) {
          const ok = await SupabaseService.syncTask(t);
          if (!ok) errors.push(`Failed to sync task ${t.title}`);
        }
      }

      // 6. Invoices
      if (state.invoices?.length) {
        for (const inv of state.invoices) {
          const ok = await SupabaseService.syncInvoice(inv);
          if (!ok) errors.push(`Failed to sync invoice ${inv.invoiceNumber}`);
        }
      }

      // 7. Payments
      if (state.payments?.length) {
        for (const pay of state.payments) {
          const ok = await SupabaseService.syncPayment(pay);
          if (!ok) errors.push(`Failed to sync payment of ₹${pay.amount}`);
        }
      }

      // 8. Expenses
      if (state.expenses?.length) {
        for (const exp of state.expenses) {
          const ok = await SupabaseService.syncExpense(exp);
          if (!ok) errors.push(`Failed to sync expense ${exp.title}`);
        }
      }

      // 9. Activities
      if (state.activities?.length) {
        for (const act of state.activities.slice(0, 30)) {
          await SupabaseService.syncActivity(act);
        }
      }

      return {
        success: errors.length === 0,
        errors,
      };
    } catch (e: any) {
      return {
        success: false,
        errors: [e.message || 'Unknown error syncing to Supabase'],
      };
    }
  }

  /**
   * Pulls latest data from Supabase tables to update local cache
   */
  public static async pullDataFromSupabase(companyId: string): Promise<any | null> {
    try {
      const [
        { data: clients },
        { data: projects },
        { data: tasks },
        { data: invoices },
        { data: payments },
        { data: expenses },
      ] = await Promise.all([
        supabase.from('clients').select('*').eq('company_id', companyId),
        supabase.from('projects').select('*').eq('company_id', companyId),
        supabase.from('tasks').select('*').eq('company_id', companyId),
        supabase.from('invoices').select('*').eq('company_id', companyId),
        supabase.from('payments').select('*').eq('company_id', companyId),
        supabase.from('expenses').select('*').eq('company_id', companyId),
      ]);

      return {
        clients,
        projects,
        tasks,
        invoices,
        payments,
        expenses,
      };
    } catch (e) {
      console.warn('[Supabase Sync] Exception on pullDataFromSupabase:', e);
      return null;
    }
  }
}
