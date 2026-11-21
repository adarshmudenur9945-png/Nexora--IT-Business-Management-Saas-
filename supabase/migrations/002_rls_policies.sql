-- ==============================================================================
-- NEXORA IT Business Management SaaS — Migration 002: Row Level Security (RLS)
-- ==============================================================================

-- Enable Row Level Security on all core tables
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_work_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Security Helper Functions
CREATE OR REPLACE FUNCTION public.get_auth_companies()
RETURNS SETOF UUID
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
    SELECT company_id 
    FROM public.company_members 
    WHERE user_id = auth.uid() 
      AND status = 'active';
$$;

CREATE OR REPLACE FUNCTION public.get_user_role_in_company(lookup_company_id UUID)
RETURNS public.user_role
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
    SELECT role 
    FROM public.company_members 
    WHERE user_id = auth.uid() 
      AND company_id = lookup_company_id 
      AND status = 'active'
    LIMIT 1;
$$;

-- ------------------------------------------------------------------------------
-- 1. Profiles RLS
-- ------------------------------------------------------------------------------
CREATE POLICY "Users can read own profile and teammate profiles"
ON public.profiles FOR SELECT
USING (
    id = auth.uid() OR
    id IN (
        SELECT user_id FROM public.company_members
        WHERE company_id IN (SELECT public.get_auth_companies())
    )
);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
USING (id = auth.uid());

-- ------------------------------------------------------------------------------
-- 2. Companies RLS
-- ------------------------------------------------------------------------------
CREATE POLICY "Members can view authorized company workspaces"
ON public.companies FOR SELECT
USING (id IN (SELECT public.get_auth_companies()));

CREATE POLICY "Owners can update their company profile"
ON public.companies FOR UPDATE
USING (
    id IN (SELECT public.get_auth_companies()) AND
    public.get_user_role_in_company(id) = 'owner'
);

-- ------------------------------------------------------------------------------
-- 3. Company Members RLS
-- ------------------------------------------------------------------------------
CREATE POLICY "Members can view teammates in same company"
ON public.company_members FOR SELECT
USING (company_id IN (SELECT public.get_auth_companies()));

CREATE POLICY "Owners can manage team membership"
ON public.company_members FOR ALL
USING (
    company_id IN (SELECT public.get_auth_companies()) AND
    public.get_user_role_in_company(company_id) = 'owner'
);

-- ------------------------------------------------------------------------------
-- 4. Clients RLS
-- ------------------------------------------------------------------------------
CREATE POLICY "Workspace members can view clients"
ON public.clients FOR SELECT
USING (company_id IN (SELECT public.get_auth_companies()));

CREATE POLICY "Owners and PMs can manage clients"
ON public.clients FOR ALL
USING (
    company_id IN (SELECT public.get_auth_companies()) AND
    public.get_user_role_in_company(company_id) IN ('owner', 'project_manager')
);

-- ------------------------------------------------------------------------------
-- 5. Projects RLS
-- ------------------------------------------------------------------------------
CREATE POLICY "Workspace members can view company projects"
ON public.projects FOR SELECT
USING (company_id IN (SELECT public.get_auth_companies()));

CREATE POLICY "Owners and PMs can create/update projects"
ON public.projects FOR ALL
USING (
    company_id IN (SELECT public.get_auth_companies()) AND
    public.get_user_role_in_company(company_id) IN ('owner', 'project_manager')
);

-- ------------------------------------------------------------------------------
-- 6. Tasks RLS
-- ------------------------------------------------------------------------------
CREATE POLICY "Workspace members can view tasks"
ON public.tasks FOR SELECT
USING (company_id IN (SELECT public.get_auth_companies()));

CREATE POLICY "Owners and PMs can manage all tasks"
ON public.tasks FOR ALL
USING (
    company_id IN (SELECT public.get_auth_companies()) AND
    public.get_user_role_in_company(company_id) IN ('owner', 'project_manager')
);

CREATE POLICY "Employees can update their assigned tasks"
ON public.tasks FOR UPDATE
USING (
    company_id IN (SELECT public.get_auth_companies()) AND
    assignee_id IN (
        SELECT id FROM public.company_members WHERE user_id = auth.uid()
    )
);

-- ------------------------------------------------------------------------------
-- 7. Task Work Notes RLS
-- ------------------------------------------------------------------------------
CREATE POLICY "Members can view task work notes in company"
ON public.task_work_notes FOR SELECT
USING (
    task_id IN (
        SELECT id FROM public.tasks WHERE company_id IN (SELECT public.get_auth_companies())
    )
);

CREATE POLICY "Members can create work notes on company tasks"
ON public.task_work_notes FOR INSERT
WITH CHECK (
    task_id IN (
        SELECT id FROM public.tasks WHERE company_id IN (SELECT public.get_auth_companies())
    )
);

-- ------------------------------------------------------------------------------
-- 8. Invoices & Invoice Items RLS (Financial Isolation)
-- ------------------------------------------------------------------------------
CREATE POLICY "Owners and PMs can view and manage invoices"
ON public.invoices FOR ALL
USING (
    company_id IN (SELECT public.get_auth_companies()) AND
    public.get_user_role_in_company(company_id) IN ('owner', 'project_manager')
);

CREATE POLICY "Owners and PMs can view and manage invoice items"
ON public.invoice_items FOR ALL
USING (
    invoice_id IN (
        SELECT id FROM public.invoices 
        WHERE company_id IN (SELECT public.get_auth_companies()) AND
              public.get_user_role_in_company(company_id) IN ('owner', 'project_manager')
    )
);

-- ------------------------------------------------------------------------------
-- 9. Payments RLS
-- ------------------------------------------------------------------------------
CREATE POLICY "Owners and PMs can view and record payments"
ON public.payments FOR ALL
USING (
    company_id IN (SELECT public.get_auth_companies()) AND
    public.get_user_role_in_company(company_id) IN ('owner', 'project_manager')
);

-- ------------------------------------------------------------------------------
-- 10. Expenses RLS
-- ------------------------------------------------------------------------------
CREATE POLICY "Owners and authorized managers can view and manage expenses"
ON public.expenses FOR ALL
USING (
    company_id IN (SELECT public.get_auth_companies()) AND
    public.get_user_role_in_company(company_id) IN ('owner', 'project_manager')
);

-- ------------------------------------------------------------------------------
-- 11. Activity Logs RLS
-- ------------------------------------------------------------------------------
CREATE POLICY "Members can view company activity logs"
ON public.activity_logs FOR SELECT
USING (company_id IN (SELECT public.get_auth_companies()));
