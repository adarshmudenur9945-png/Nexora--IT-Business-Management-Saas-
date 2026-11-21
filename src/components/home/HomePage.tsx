import React, { useState } from 'react';
import {
  Users,
  FolderKanban,
  CheckSquare,
  Receipt,
  CreditCard,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  BarChart3,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const HomePage: React.FC = () => {
  const {
    setPageMode,
    loginAsAdmin,
    isAuthenticated,
  } = useApp();

  // The single Admin Login portal state (starts blank without default values)
  const [heroEmail, setHeroEmail] = useState('');
  const [heroPassword, setHeroPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [heroError, setHeroError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setHeroError('');

    if (!heroEmail.trim() || !heroPassword) {
      setHeroError('Please enter both your admin username/email and password.');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const res = loginAsAdmin(heroEmail, heroPassword);
      setIsSubmitting(false);
      if (!res.success) {
        setHeroError(res.error || 'Authentication failed. Please verify credentials.');
      }
    }, 300);
  };

  const scrollToAdminLogin = () => {
    const el = document.getElementById('admin-login');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const input = document.getElementById('admin-email-input');
      if (input) input.focus();
    }
  };

  const modules = [
    {
      icon: Users,
      title: 'Client Management',
      desc: 'Centralize contact profiles, company organization data, and associated projects and invoices in one view.',
      accent: 'text-blue-600 bg-blue-50 border-blue-200',
    },
    {
      icon: FolderKanban,
      title: 'Project Delivery',
      desc: 'Track project milestones, due dates, budgets, and lead managers. Overdue projects are automatically highlighted.',
      accent: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    },
    {
      icon: CheckSquare,
      title: 'Employee & Task Sprints',
      desc: 'Kanban boards and lists for task assignment. Developers log timestamped work notes directly on sprint items.',
      accent: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    },
    {
      icon: Receipt,
      title: 'Invoicing & Balances',
      desc: 'Itemized invoices with automated GST, discount, and balance math. Outstanding balance is strictly enforced.',
      accent: 'text-amber-600 bg-amber-50 border-amber-200',
    },
    {
      icon: CreditCard,
      title: 'Expense Management',
      desc: 'Audit operating expenditures across salaries, indiranagar rent, cloud hosting, and SaaS subscriptions.',
      accent: 'text-rose-600 bg-rose-50 border-rose-200',
    },
    {
      icon: BarChart3,
      title: 'Business Performance',
      desc: 'Real-time cashflow visualizer and operational KPI cockpit derived 100% from actual database records.',
      accent: 'text-cyan-600 bg-cyan-50 border-cyan-200',
    },
  ];

  const pricingPlans = [
    {
      name: 'Starter',
      price: '₹299',
      cadence: 'per month',
      target: 'For early-stage agencies & boutique studios',
      features: [
        'Up to 15 active client accounts',
        'Unlimited projects and sprint tasks',
        'Basic invoicing with PDF export',
        'Up to 5 team member seats',
        'Standard dashboard reporting',
      ],
      highlight: false,
    },
    {
      name: 'Growth',
      price: '₹699',
      cadence: 'per month',
      target: 'For expanding website & software agencies',
      features: [
        'Unlimited client accounts',
        'Full project delivery & milestones',
        'GST-compliant invoicing & payment tracking',
        'Up to 25 team member seats with RBAC',
        'Detailed cashflow & expense analytics',
        'Dedicated workspace isolation',
      ],
      highlight: true,
    },
    {
      name: 'Professional',
      price: '₹1,499',
      cadence: 'per month',
      target: 'For multi-project IT service companies',
      features: [
        'Multi-tenant enterprise workspaces',
        'Unlimited team seats & custom roles',
        'Custom currency & jurisdictional taxes',
        'Full audit logging & historical ledgers',
        'Priority technical support & SLA',
        'Full API & database migration access',
      ],
      highlight: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col">
      {/* Top Bar Contract (Zone 1: Brand, Zone 2: Nav Links, Zone 3: Primary CTA) */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-8 px-6 lg:px-12 py-4 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-xs tracking-wider">
            N
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            NEXORA
          </span>
        </div>

        {/* Zone 2: Concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
          <a href="#features" className="hover:text-blue-600 transition-colors whitespace-nowrap">
            Features
          </a>
          <a href="#modules" className="hover:text-blue-600 transition-colors whitespace-nowrap">
            Core Modules
          </a>
          <a href="#workflow" className="hover:text-blue-600 transition-colors whitespace-nowrap">
            Agency Workflow
          </a>
          <a href="#pricing" className="hover:text-blue-600 transition-colors whitespace-nowrap">
            Pricing
          </a>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <button
              onClick={() => setPageMode('app')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Go to Admin Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={scrollToAdminLogin}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-lg shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>Admin Login Portal</span>
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-28 px-6 lg:px-12 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Value Proposition */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-md">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              <span>Tailored for Small IT Companies & Web Agencies</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              One Platform. <br />
              <span className="text-blue-600">Complete Business Control.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Replace disconnected spreadsheets with a unified, role-based management cockpit.
              Seamlessly link client accounts, project deadlines, developer sprint tasks, milestone invoices,
              verified payments, and operational expenses in real time.
            </p>

            {/* Trust Markers */}
            <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-4 text-xs">
              <div>
                <p className="font-extrabold text-slate-900 font-mono text-base">6 Modules</p>
                <p className="text-slate-500 text-[11px]">Fully functional</p>
              </div>
              <div>
                <p className="font-extrabold text-slate-900 font-mono text-base">₹ INR Default</p>
                <p className="text-slate-500 text-[11px]">Configurable currency</p>
              </div>
              <div>
                <p className="font-extrabold text-slate-900 font-mono text-base">Zero-Mock</p>
                <p className="text-slate-500 text-[11px]">Real calculated data</p>
              </div>
            </div>
          </div>

          {/* Right Column: The Single Admin Login Portal */}
          <div className="lg:col-span-5" id="admin-login">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden ring-1 ring-slate-200">
              <div className="bg-[#0F172A] p-5 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-md bg-blue-600 text-white">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold tracking-tight">Admin Login Portal</h3>
                      <p className="text-[11px] text-slate-400">Owner & Administrator Access</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono uppercase bg-blue-950 text-blue-400 px-2 py-0.5 rounded border border-blue-800">
                    Secure RBAC
                  </span>
                </div>
              </div>

              {/* Form Content */}
              <div className="p-6 space-y-4">
                {heroError && (
                  <div className="p-2.5 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
                    {heroError}
                  </div>
                )}

                <form onSubmit={handleAdminLogin} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Admin Email / Username <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="admin-email-input"
                        type="email"
                        required
                        value={heroEmail}
                        onChange={(e) => setHeroEmail(e.target.value)}
                        placeholder="Enter admin email or username"
                        className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Admin Password <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={heroPassword}
                        onChange={(e) => setHeroPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full pl-9 pr-9 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="p-1 text-slate-400 hover:text-slate-600 absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <span>Authenticating...</span>
                    ) : (
                      <>
                        <span>Sign In as Admin</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </form>

                <p className="text-[11px] text-center text-slate-400">
                  Role: Owner / Admin · Workspace: Acrobyte Digital Studios
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interface Preview Strip (Static preview without live demo bypass) */}
      <section id="features" className="bg-slate-900 py-16 px-6 lg:px-12 text-white">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-400">
              Interface Overview
            </span>
            <h2 className="text-2xl font-bold tracking-tight mt-1">
              Executive Agency Operations Cockpit
            </h2>
          </div>

          {/* Realistic Dashboard Mockup */}
          <div className="bg-[#0B1120] rounded-xl border border-slate-800 p-5 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="ml-2 font-mono text-slate-400">nexora.app/workspace/acrobyte-studios</span>
              </div>
              <span className="font-mono text-emerald-400 text-[11px]">● Live Database Connected</span>
            </div>

            {/* Mock KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[11px]">Active Projects</span>
                <p className="text-xl font-bold font-mono text-white mt-1">4 Active</p>
                <p className="text-[10px] text-slate-500 mt-1">1 Overdue flagged</p>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[11px]">Payments Collected</span>
                <p className="text-xl font-bold font-mono text-emerald-400 mt-1">₹9,12,280</p>
                <p className="text-[10px] text-emerald-500 mt-1">Actual bank receipts</p>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[11px]">Outstanding Receivables</span>
                <p className="text-xl font-bold font-mono text-amber-400 mt-1">₹3,81,000</p>
                <p className="text-[10px] text-amber-500 mt-1">Pending client clearance</p>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[11px]">Recorded Expenses</span>
                <p className="text-xl font-bold font-mono text-rose-400 mt-1">₹4,31,800</p>
                <p className="text-[10px] text-slate-500 mt-1">Payroll, Rent, Cloud</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The 6 Core Modules Section */}
      <section id="modules" className="py-20 px-6 lg:px-12 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-600">
            Engineered For Agency Operations
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Six Specialized Functional Modules
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Every module is designed to eliminate manual data entry and synchronize client work with business finances.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((m, idx) => {
            const Icon = m.icon;
            return (
              <div
                key={idx}
                className="bg-white p-6 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all space-y-3"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${m.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{m.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{m.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Agency Workflow Section */}
      <section id="workflow" className="py-16 px-6 lg:px-12 bg-slate-100/60 border-y border-slate-200">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              The Complete Client Lifecycle
            </h2>
            <p className="text-xs text-slate-600">
              From contract agreement to task sprint delivery and payment reconciliation
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
              <span className="text-xs font-mono font-bold text-blue-600">01. Client Onboarding</span>
              <h4 className="text-sm font-bold text-slate-900">Add Account & SOW</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Store client contact details, organization address, and link associated project deliverables.
              </p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
              <span className="text-xs font-mono font-bold text-indigo-600">02. Project & Sprint</span>
              <h4 className="text-sm font-bold text-slate-900">Assign Tasks & Lead</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Allocate developers, track Kanban stages, review progress, and prevent overdue delays.
              </p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
              <span className="text-xs font-mono font-bold text-amber-600">03. Invoicing</span>
              <h4 className="text-sm font-bold text-slate-900">Issue Milestone Bill</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Calculate subtotal, discount, GST/Tax, and generate printable tax invoices with client details.
              </p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
              <span className="text-xs font-mono font-bold text-emerald-600">04. Cashflow Control</span>
              <h4 className="text-sm font-bold text-slate-900">Record Funds & Audit</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Record bank transfers and monitor net operating cash flow against overhead expenses.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section (From BRD) */}
      <section id="pricing" className="py-20 px-6 lg:px-12 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-600">
            Predictable Pricing
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Transparent Monthly Subscriptions
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Tailored for early-stage agencies, scaling studios, and full-service IT companies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {pricingPlans.map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between border transition-all ${
                plan.highlight
                  ? 'bg-white border-blue-600 shadow-xl ring-2 ring-blue-600/20 relative'
                  : 'bg-white border-slate-200'
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] uppercase font-bold tracking-wider px-3 py-0.5 rounded-full">
                  Most Popular for Agencies
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">{plan.target}</p>
                </div>

                <div className="pt-2">
                  <span className="text-3xl font-extrabold text-slate-900 font-mono">{plan.price}</span>
                  <span className="text-xs text-slate-500 ml-1">/ {plan.cadence}</span>
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-slate-100 text-xs text-slate-600">
                  {plan.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#0F172A] text-slate-400 py-12 px-6 lg:px-12 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-xs">
              N
            </div>
            <div>
              <span className="text-sm font-bold text-white tracking-tight">NEXORA</span>
              <p className="text-[11px] text-slate-500">IT Business Management SaaS</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-[11px]">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#modules" className="hover:text-white transition-colors">Modules</a>
            <a href="#workflow" className="hover:text-white transition-colors">Workflow</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </div>

          <p className="text-[11px] text-slate-500">
            © {new Date().getFullYear()} Nexora Technologies. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
