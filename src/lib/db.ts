import {
  Company,
  CompanyMember,
  Client,
  Project,
  Task,
  Invoice,
  Payment,
  Expense,
  ActivityLog,
  NotificationItem,
  UserRole,
} from '../types';
import { SupabaseService } from './supabase';

const STORAGE_KEY = 'nexora_database_state_v2';

export interface DatabaseState {
  companies: Company[];
  members: CompanyMember[];
  clients: Client[];
  projects: Project[];
  tasks: Task[];
  invoices: Invoice[];
  payments: Payment[];
  expenses: Expense[];
  activities: ActivityLog[];
  notifications: NotificationItem[];
}

// Initial rich seed data
export const INITIAL_SEED_DATA: DatabaseState = {
  companies: [
    {
      id: 'comp-acrobyte-01',
      name: 'Acrobyte Digital Studios',
      slug: 'acrobyte-studios',
      tagline: 'Enterprise Web & Cloud Solutions',
      email: 'ops@acrobyte.io',
      phone: '+91 98765 43210',
      address: 'Indiranagar 100ft Road, Bengaluru, Karnataka 560038',
      currency: 'INR',
      currencySymbol: '₹',
      taxNumber: '29AAAAA0000A1Z5',
      createdAt: '2026-01-10T09:00:00Z',
      ownerId: 'usr-adarsh-01',
    },
    {
      id: 'comp-vertex-02',
      name: 'Vertex Cloud Labs',
      slug: 'vertex-cloud',
      tagline: 'Modern Cloud & Microservices Engineering',
      email: 'contact@vertexcloud.tech',
      phone: '+91 98450 11223',
      address: 'Hitech City Phase 2, Hyderabad, Telangana 500081',
      currency: 'INR',
      currencySymbol: '₹',
      taxNumber: '36BBBBB1111B1Z9',
      createdAt: '2026-02-01T10:00:00Z',
      ownerId: 'usr-siddharth-02',
    },
  ],
  members: [
    // Acrobyte team
    {
      id: 'usr-adarsh-01',
      companyId: 'comp-acrobyte-01',
      userId: 'usr-adarsh-01',
      name: 'Adarsh Mudenur',
      email: 'adarshmudenur9945@gmail.com',
      role: 'owner',
      phone: '+91 98765 43210',
      designation: 'Managing Director & Administrator',
      status: 'active',
      joinedAt: '2026-01-01T09:00:00Z',
      avatarColor: 'bg-blue-600',
    },
    {
      id: 'usr-ananya-02',
      companyId: 'comp-acrobyte-01',
      userId: 'usr-ananya-02',
      name: 'Ananya Sen',
      email: 'ananya@acrobyte.io',
      role: 'project_manager',
      phone: '+91 98765 43211',
      designation: 'Senior Project Manager & Scrum Master',
      status: 'active',
      joinedAt: '2026-01-15T10:00:00Z',
      avatarColor: 'bg-indigo-600',
    },
    {
      id: 'usr-vikram-03',
      companyId: 'comp-acrobyte-01',
      userId: 'usr-vikram-03',
      name: 'Vikram Patel',
      email: 'vikram@acrobyte.io',
      role: 'employee',
      phone: '+91 98765 43212',
      designation: 'Lead Full-Stack Engineer',
      status: 'active',
      joinedAt: '2026-02-01T09:30:00Z',
      avatarColor: 'bg-emerald-600',
    },
    {
      id: 'usr-priya-04',
      companyId: 'comp-acrobyte-01',
      userId: 'usr-priya-04',
      name: 'Priya Nair',
      email: 'priya@acrobyte.io',
      role: 'employee',
      phone: '+91 98765 43213',
      designation: 'Product Designer & Frontend Dev',
      status: 'active',
      joinedAt: '2026-02-15T11:00:00Z',
      avatarColor: 'bg-purple-600',
    },
    {
      id: 'usr-rohan-05',
      companyId: 'comp-acrobyte-01',
      userId: 'usr-rohan-05',
      name: 'Rohan Mehta',
      email: 'rohan@acrobyte.io',
      role: 'employee',
      phone: '+91 98765 43214',
      designation: 'DevOps & Cloud Architect',
      status: 'active',
      joinedAt: '2026-03-01T09:00:00Z',
      avatarColor: 'bg-amber-600',
    },
    // Vertex team member
    {
      id: 'usr-siddharth-02',
      companyId: 'comp-vertex-02',
      userId: 'usr-siddharth-02',
      name: 'Siddharth Rao',
      email: 'siddharth@vertexcloud.tech',
      role: 'owner',
      phone: '+91 98450 11223',
      designation: 'CEO & Principal Architect',
      status: 'active',
      joinedAt: '2026-02-01T10:00:00Z',
      avatarColor: 'bg-cyan-600',
    },
  ],
  clients: [
    {
      id: 'cli-01',
      companyId: 'comp-acrobyte-01',
      name: 'Sameer Verma',
      organization: 'Zenith Retail Pvt Ltd',
      email: 'sameer.verma@zenithretail.in',
      phone: '+91 98200 44556',
      address: 'Bandra-Kurla Complex, Mumbai, Maharashtra 400051',
      notes: 'Leading fashion retail chain moving to headless omnichannel commerce.',
      status: 'active',
      createdAt: '2026-01-18T10:30:00Z',
      updatedAt: '2026-01-18T10:30:00Z',
    },
    {
      id: 'cli-02',
      companyId: 'comp-acrobyte-01',
      name: 'Kavita Sundaram',
      organization: 'Apex FinTech Solutions',
      email: 'kavita@apexfintech.com',
      phone: '+91 98400 99887',
      address: 'OMR Cyber Corridor, Chennai, Tamil Nadu 600096',
      notes: 'B2B wealth management and algorithmic trading interface.',
      status: 'active',
      createdAt: '2026-01-22T14:15:00Z',
      updatedAt: '2026-02-10T11:00:00Z',
    },
    {
      id: 'cli-03',
      companyId: 'comp-acrobyte-01',
      name: 'Dr. Alok Mukherjee',
      organization: 'MedPulse Healthcare',
      email: 'alok@medpulsecare.org',
      phone: '+91 97110 33221',
      address: 'Connaught Place, New Delhi 110001',
      notes: 'Hospital chain building multi-specialty telemedicine & appointment system.',
      status: 'active',
      createdAt: '2026-02-05T09:00:00Z',
      updatedAt: '2026-02-05T09:00:00Z',
    },
    {
      id: 'cli-04',
      companyId: 'comp-acrobyte-01',
      name: 'Meera Deshmukh',
      organization: 'BlueWave Hospitality',
      email: 'meera@bluewavehotels.com',
      phone: '+91 98221 77665',
      address: 'Panaji Promenade, Goa 403001',
      notes: 'Luxury boutique resort group requiring real-time reservation & guest portal.',
      status: 'active',
      createdAt: '2026-02-14T16:20:00Z',
      updatedAt: '2026-02-14T16:20:00Z',
    },
    {
      id: 'cli-05',
      companyId: 'comp-acrobyte-01',
      name: 'Harish Chandra',
      organization: 'Nova Logistics Tech',
      email: 'harish@novalogistics.in',
      phone: '+91 99000 12345',
      address: 'Peenya Industrial Area, Bengaluru 560058',
      notes: 'Fleet tracking and freight dispatch operations platform.',
      status: 'inactive',
      createdAt: '2026-02-28T12:00:00Z',
      updatedAt: '2026-03-01T10:00:00Z',
    },
    // Vertex client
    {
      id: 'cli-vertex-01',
      companyId: 'comp-vertex-02',
      name: 'Rohit Gupta',
      organization: 'Krypton BioSystems',
      email: 'rohit@kryptonbio.com',
      phone: '+91 98111 22334',
      address: 'Genome Valley, Hyderabad 500078',
      notes: 'Genomics telemetry pipeline.',
      status: 'active',
      createdAt: '2026-02-10T11:00:00Z',
      updatedAt: '2026-02-10T11:00:00Z',
    },
  ],
  projects: [
    {
      id: 'prj-01',
      companyId: 'comp-acrobyte-01',
      clientId: 'cli-01',
      name: 'Zenith Omnichannel E-Commerce',
      description: 'Custom React & Node.js commerce storefront with inventory sync and headless checkout.',
      budget: 450000,
      startDate: '2026-02-01',
      dueDate: '2026-11-20',
      managerId: 'usr-ananya-02',
      status: 'In Progress',
      progress: 68,
      createdAt: '2026-01-25T10:00:00Z',
      updatedAt: '2026-03-01T15:00:00Z',
    },
    {
      id: 'prj-02',
      companyId: 'comp-acrobyte-01',
      clientId: 'cli-02',
      name: 'Apex Wealth Banking Portal',
      description: 'Secure customer portfolio dashboard with charting, statement generation, and MFA.',
      budget: 680000,
      startDate: '2026-01-15',
      dueDate: '2026-08-30',
      managerId: 'usr-ananya-02',
      status: 'Completed',
      progress: 100,
      createdAt: '2026-01-15T10:00:00Z',
      updatedAt: '2026-08-28T18:00:00Z',
    },
    {
      id: 'prj-03',
      companyId: 'comp-acrobyte-01',
      clientId: 'cli-03',
      name: 'MedPulse Telemedicine App',
      description: 'WebRTC video consultations, prescription builder, and patient electronic health records.',
      budget: 520000,
      startDate: '2026-02-10',
      dueDate: '2026-10-31', // Overdue (earlier than current date 2026-11-05)
      managerId: 'usr-ananya-02',
      status: 'In Progress',
      progress: 45,
      createdAt: '2026-02-08T09:00:00Z',
      updatedAt: '2026-03-02T11:00:00Z',
    },
    {
      id: 'prj-04',
      companyId: 'comp-acrobyte-01',
      clientId: 'cli-04',
      name: 'BlueWave Hotel Booking Engine',
      description: 'Multi-property booking engine, room availability calendar, and payment gateway.',
      budget: 380000,
      startDate: '2026-11-15',
      dueDate: '2027-02-28',
      managerId: 'usr-ananya-02',
      status: 'Planned',
      progress: 0,
      createdAt: '2026-03-01T14:00:00Z',
      updatedAt: '2026-03-01T14:00:00Z',
    },
    {
      id: 'prj-05',
      companyId: 'comp-acrobyte-01',
      clientId: 'cli-05',
      name: 'Nova Fleet Dispatch Mobile App',
      description: 'Driver GPS route optimization, electronic proof of delivery, and offline sync.',
      budget: 310000,
      startDate: '2026-02-20',
      dueDate: '2026-12-15',
      managerId: 'usr-ananya-02',
      status: 'On Hold',
      progress: 25,
      createdAt: '2026-02-20T10:00:00Z',
      updatedAt: '2026-03-02T16:00:00Z',
    },
    // Vertex project
    {
      id: 'prj-vertex-01',
      companyId: 'comp-vertex-02',
      clientId: 'cli-vertex-01',
      name: 'Krypton DNA Sequencing API',
      description: 'High-throughput FASTQ processor with serverless Kubernetes jobs.',
      budget: 750000,
      startDate: '2026-02-15',
      dueDate: '2026-12-30',
      managerId: 'usr-siddharth-02',
      status: 'In Progress',
      progress: 40,
      createdAt: '2026-02-12T10:00:00Z',
      updatedAt: '2026-02-12T10:00:00Z',
    },
  ],
  tasks: [
    {
      id: 'tsk-01',
      companyId: 'comp-acrobyte-01',
      projectId: 'prj-01',
      title: 'Design Checkout & Cart Flow Wireframes',
      description: 'High-fidelity Figma wireframes for 3-step guest and logged-in checkout.',
      assigneeId: 'usr-priya-04',
      priority: 'High',
      dueDate: '2026-11-10',
      status: 'Completed',
      workNotes: [
        {
          id: 'wn-01',
          taskId: 'tsk-01',
          authorId: 'usr-priya-04',
          authorName: 'Priya Nair',
          content: 'Completed design tokens and delivered to Zenith design review team.',
          createdAt: '2026-11-04T16:00:00Z',
        },
      ],
      createdAt: '2026-02-10T10:00:00Z',
      updatedAt: '2026-11-04T16:00:00Z',
    },
    {
      id: 'tsk-02',
      companyId: 'comp-acrobyte-01',
      projectId: 'prj-01',
      title: 'Integrate Razorpay & Stripe Payment Webhooks',
      description: 'Handle idempotency, payment confirmation signature verification, and automated retries.',
      assigneeId: 'usr-vikram-03',
      priority: 'Urgent',
      dueDate: '2026-11-12',
      status: 'In Progress',
      workNotes: [
        {
          id: 'wn-02',
          taskId: 'tsk-02',
          authorId: 'usr-vikram-03',
          authorName: 'Vikram Patel',
          content: 'Webhook secret verification implemented. Writing unit tests for idempotency keys.',
          createdAt: '2026-11-05T14:30:00Z',
        },
      ],
      createdAt: '2026-02-12T11:00:00Z',
      updatedAt: '2026-11-05T14:30:00Z',
    },
    {
      id: 'tsk-03',
      companyId: 'comp-acrobyte-01',
      projectId: 'prj-01',
      title: 'Elasticsearch Catalog Indexing & Faceted Filtering',
      description: 'Index 15,000 SKUs with color, size, price, and category facets.',
      assigneeId: 'usr-rohan-05',
      priority: 'Medium',
      dueDate: '2026-11-18',
      status: 'In Progress',
      createdAt: '2026-02-15T09:00:00Z',
      updatedAt: '2026-03-01T10:00:00Z',
    },
    {
      id: 'tsk-04',
      companyId: 'comp-acrobyte-01',
      projectId: 'prj-03',
      title: 'HIPAA & Consent Form Encryption Audit',
      description: 'Audit patient health records data-at-rest and in-transit TLS configuration.',
      assigneeId: 'usr-rohan-05',
      priority: 'Urgent',
      dueDate: '2026-11-02', // Overdue!
      status: 'In Review',
      workNotes: [
        {
          id: 'wn-03',
          taskId: 'tsk-04',
          authorId: 'usr-rohan-05',
          authorName: 'Rohan Mehta',
          content: 'KMS customer managed keys configured. Awaiting final sign-off from compliance officer.',
          createdAt: '2026-11-04T12:00:00Z',
        },
      ],
      createdAt: '2026-02-18T10:00:00Z',
      updatedAt: '2026-11-04T12:00:00Z',
    },
    {
      id: 'tsk-05',
      companyId: 'comp-acrobyte-01',
      projectId: 'prj-03',
      title: 'WebRTC Peer Connection Fallback to TURN Servers',
      description: 'Setup coturn relay server on AWS Mumbai for restricted symmetric NAT environments.',
      assigneeId: 'usr-vikram-03',
      priority: 'High',
      dueDate: '2026-11-15',
      status: 'To Do',
      createdAt: '2026-02-20T11:00:00Z',
      updatedAt: '2026-02-20T11:00:00Z',
    },
    {
      id: 'tsk-06',
      companyId: 'comp-acrobyte-01',
      projectId: 'prj-03',
      title: 'Doctor Schedule Calendar & Slot Booking System',
      description: 'Timezone-aware scheduling with 15-minute slot reservation and SMS confirmations.',
      assigneeId: undefined, // Unassigned test task!
      priority: 'Medium',
      dueDate: '2026-11-25',
      status: 'To Do',
      createdAt: '2026-02-22T14:00:00Z',
      updatedAt: '2026-02-22T14:00:00Z',
    },
    {
      id: 'tsk-07',
      companyId: 'comp-acrobyte-01',
      projectId: 'prj-02',
      title: 'Security Penetration Testing & Fix Vulnerabilities',
      description: 'Remediate OWASP top 10 items flagged by third-party auditor.',
      assigneeId: 'usr-vikram-03',
      priority: 'High',
      dueDate: '2026-08-20',
      status: 'Completed',
      createdAt: '2026-07-01T10:00:00Z',
      updatedAt: '2026-08-18T17:00:00Z',
    },
    {
      id: 'tsk-08',
      companyId: 'comp-acrobyte-01',
      projectId: 'prj-04',
      title: 'Architecture Blueprint & Tech Stack Finalization',
      description: 'Finalize Next.js App Router, PostgreSQL, Prisma, and Redis caching strategy.',
      assigneeId: 'usr-ananya-02',
      priority: 'Medium',
      dueDate: '2026-11-20',
      status: 'To Do',
      createdAt: '2026-03-01T11:00:00Z',
      updatedAt: '2026-03-01T11:00:00Z',
    },
  ],
  invoices: [
    {
      id: 'inv-01',
      companyId: 'comp-acrobyte-01',
      clientId: 'cli-02',
      projectId: 'prj-02',
      invoiceNumber: 'INV-2026-001',
      issueDate: '2026-08-15',
      dueDate: '2026-08-30',
      currency: 'INR',
      currencySymbol: '₹',
      items: [
        {
          id: 'item-01',
          description: 'Apex Wealth Banking Portal - Final Milestone & Delivery',
          quantity: 1,
          unitPrice: 500000,
          lineTotal: 500000,
        },
        {
          id: 'item-02',
          description: 'Cloud Infrastructure & High Availability Setup',
          quantity: 1,
          unitPrice: 180000,
          lineTotal: 180000,
        },
      ],
      subtotal: 680000,
      discountPercentage: 5,
      discountAmount: 34000,
      taxPercentage: 18,
      taxAmount: 116280,
      total: 762280,
      status: 'Paid',
      notes: 'Thank you for your business. Payment received with thanks.',
      createdAt: '2026-08-15T10:00:00Z',
      updatedAt: '2026-08-28T16:00:00Z',
    },
    {
      id: 'inv-02',
      companyId: 'comp-acrobyte-01',
      clientId: 'cli-01',
      projectId: 'prj-01',
      invoiceNumber: 'INV-2026-002',
      issueDate: '2026-10-15',
      dueDate: '2026-10-31',
      currency: 'INR',
      currencySymbol: '₹',
      items: [
        {
          id: 'item-03',
          description: 'Zenith E-Commerce - Sprint 1 & 2 Frontend Storefront & CMS',
          quantity: 1,
          unitPrice: 250000,
          lineTotal: 250000,
        },
      ],
      subtotal: 250000,
      discountPercentage: 0,
      discountAmount: 0,
      taxPercentage: 18,
      taxAmount: 45000,
      total: 295000,
      status: 'Partially Paid',
      notes: 'Milestone 1 invoice. 50% advance received, balance payable upon UAT.',
      createdAt: '2026-10-15T09:30:00Z',
      updatedAt: '2026-10-25T11:00:00Z',
    },
    {
      id: 'inv-03',
      companyId: 'comp-acrobyte-01',
      clientId: 'cli-03',
      projectId: 'prj-03',
      invoiceNumber: 'INV-2026-003',
      issueDate: '2026-10-01',
      dueDate: '2026-10-20', // Due date passed, no payment => Overdue!
      currency: 'INR',
      currencySymbol: '₹',
      items: [
        {
          id: 'item-04',
          description: 'MedPulse Telemedicine - Phase 1 Telehealth MVP Milestone',
          quantity: 1,
          unitPrice: 200000,
          lineTotal: 200000,
        },
      ],
      subtotal: 200000,
      discountPercentage: 0,
      discountAmount: 0,
      taxPercentage: 18,
      taxAmount: 36000,
      total: 236000,
      status: 'Overdue',
      notes: 'Payment reminder sent on 25th Oct. Awaiting finance clearance.',
      createdAt: '2026-10-01T10:00:00Z',
      updatedAt: '2026-10-21T09:00:00Z',
    },
    {
      id: 'inv-04',
      companyId: 'comp-acrobyte-01',
      clientId: 'cli-01',
      projectId: 'prj-01',
      invoiceNumber: 'INV-2026-004',
      issueDate: '2026-11-01',
      dueDate: '2026-11-20',
      currency: 'INR',
      currencySymbol: '₹',
      items: [
        {
          id: 'item-05',
          description: 'Zenith E-Commerce - Phase 2 Payment Gateway & Logistics Sync',
          quantity: 1,
          unitPrice: 150000,
          lineTotal: 150000,
        },
      ],
      subtotal: 150000,
      discountPercentage: 0,
      discountAmount: 0,
      taxPercentage: 18,
      taxAmount: 27000,
      total: 177000,
      status: 'Sent',
      notes: 'Net 20 days payment terms.',
      createdAt: '2026-11-01T10:00:00Z',
      updatedAt: '2026-11-01T10:00:00Z',
    },
    {
      id: 'inv-05',
      companyId: 'comp-acrobyte-01',
      clientId: 'cli-04',
      projectId: 'prj-04',
      invoiceNumber: 'INV-2026-005',
      issueDate: '2026-11-05',
      dueDate: '2026-11-25',
      currency: 'INR',
      currencySymbol: '₹',
      items: [
        {
          id: 'item-06',
          description: 'BlueWave Hotel Booking - Initial Project Discovery & Wireframes',
          quantity: 1,
          unitPrice: 100000,
          lineTotal: 100000,
        },
      ],
      subtotal: 100000,
      discountPercentage: 0,
      discountAmount: 0,
      taxPercentage: 18,
      taxAmount: 18000,
      total: 118000,
      status: 'Draft',
      notes: 'Draft awaiting partner review before emailing client.',
      createdAt: '2026-11-05T09:00:00Z',
      updatedAt: '2026-11-05T09:00:00Z',
    },
  ],
  payments: [
    {
      id: 'pay-01',
      companyId: 'comp-acrobyte-01',
      invoiceId: 'inv-01',
      amount: 762280, // Full payment for inv-01
      paymentDate: '2026-08-28',
      method: 'Bank Transfer',
      reference: 'NEFT-HDFC-9923847291',
      notes: 'Full payment cleared via HDFC corporate banking.',
      createdAt: '2026-08-28T16:00:00Z',
    },
    {
      id: 'pay-02',
      companyId: 'comp-acrobyte-01',
      invoiceId: 'inv-02',
      amount: 150000, // Partial payment for inv-02 (total is 295000)
      paymentDate: '2026-10-25',
      method: 'Bank Transfer',
      reference: 'RTGS-ICICI-0019283741',
      notes: '50% initial tranche payment received.',
      createdAt: '2026-10-25T11:00:00Z',
    },
  ],
  expenses: [
    {
      id: 'exp-01',
      companyId: 'comp-acrobyte-01',
      title: 'October Team Salaries & Payroll',
      category: 'Salaries',
      amount: 280000,
      expenseDate: '2026-10-31',
      vendor: 'HDFC Corporate Payroll System',
      paymentMethod: 'Bank Transfer',
      notes: 'Monthly salary disbursement for 5 full-time engineers and designers.',
      createdAt: '2026-10-31T18:00:00Z',
    },
    {
      id: 'exp-02',
      companyId: 'comp-acrobyte-01',
      title: 'Indiranagar Tech Hub Office Rent - October',
      category: 'Office Rent',
      amount: 55000,
      expenseDate: '2026-10-05',
      vendor: 'Prestige Commercial Estates',
      paymentMethod: 'Bank Transfer',
      notes: 'Monthly leased office space rent with maintenance.',
      createdAt: '2026-10-05T10:00:00Z',
    },
    {
      id: 'exp-03',
      companyId: 'comp-acrobyte-01',
      title: 'AWS Cloud Infrastructure & Staging Hosting',
      category: 'Hosting',
      amount: 32400,
      expenseDate: '2026-10-12',
      vendor: 'Amazon Web Services India Pvt Ltd',
      paymentMethod: 'Credit Card',
      notes: 'Production EKS cluster, RDS PostgreSQL, and CloudFront CDN.',
      createdAt: '2026-10-12T14:00:00Z',
    },
    {
      id: 'exp-04',
      companyId: 'comp-acrobyte-01',
      title: 'GitHub Enterprise & Figma Organization Licenses',
      category: 'Software Subscriptions',
      amount: 18500,
      expenseDate: '2026-10-15',
      vendor: 'GitHub & Figma Inc.',
      paymentMethod: 'Credit Card',
      notes: 'Quarterly developer tooling renewal.',
      createdAt: '2026-10-15T09:00:00Z',
    },
    {
      id: 'exp-05',
      companyId: 'comp-acrobyte-01',
      title: 'Airtel Office Fiber 1Gbps Dedicated Leased Line',
      category: 'Internet',
      amount: 7200,
      expenseDate: '2026-10-20',
      vendor: 'Bharti Airtel Ltd',
      paymentMethod: 'UPI',
      notes: 'High speed static IP fiber internet for office workstations.',
      createdAt: '2026-10-20T11:00:00Z',
    },
    {
      id: 'exp-06',
      companyId: 'comp-acrobyte-01',
      projectId: 'prj-01',
      title: 'Client Onsite Workshop Mumbai - Flights & Hotel',
      category: 'Travel',
      amount: 24500,
      expenseDate: '2026-10-22',
      vendor: 'MakeMyTrip Corporate',
      paymentMethod: 'Credit Card',
      notes: 'Rajesh & Ananya 2-day discovery workshop at Zenith BKC headquarters.',
      createdAt: '2026-10-22T16:00:00Z',
    },
    {
      id: 'exp-07',
      companyId: 'comp-acrobyte-01',
      title: 'Office Ergonomics, Monitors & Pantry Supplies',
      category: 'Other',
      amount: 14200,
      expenseDate: '2026-11-02',
      vendor: 'Urban Ladder & Amazon Business',
      paymentMethod: 'UPI',
      notes: 'Dual monitor arms and specialty coffee beans for cafeteria.',
      createdAt: '2026-11-02T10:30:00Z',
    },
  ],
  activities: [
    {
      id: 'act-01',
      companyId: 'comp-acrobyte-01',
      userId: 'usr-rajesh-01',
      userName: 'Rajesh Sharma',
      userRole: 'owner',
      action: 'created invoice',
      entityType: 'invoice',
      entityId: 'inv-05',
      entityName: 'INV-2026-005 (BlueWave)',
      timestamp: '2026-11-05T09:00:00Z',
    },
    {
      id: 'act-02',
      companyId: 'comp-acrobyte-01',
      userId: 'usr-vikram-03',
      userName: 'Vikram Patel',
      userRole: 'employee',
      action: 'added work note on task',
      entityType: 'task',
      entityId: 'tsk-02',
      entityName: 'Integrate Razorpay & Stripe Webhooks',
      timestamp: '2026-11-05T14:30:00Z',
    },
    {
      id: 'act-03',
      companyId: 'comp-acrobyte-01',
      userId: 'usr-priya-04',
      userName: 'Priya Nair',
      userRole: 'employee',
      action: 'completed task',
      entityType: 'task',
      entityId: 'tsk-01',
      entityName: 'Design Checkout Flow Wireframes',
      timestamp: '2026-11-04T16:00:00Z',
    },
    {
      id: 'act-04',
      companyId: 'comp-acrobyte-01',
      userId: 'usr-ananya-02',
      userName: 'Ananya Sen',
      userRole: 'project_manager',
      action: 'created project',
      entityType: 'project',
      entityId: 'prj-04',
      entityName: 'BlueWave Hotel Booking Engine',
      timestamp: '2026-11-01T14:00:00Z',
    },
    {
      id: 'act-05',
      companyId: 'comp-acrobyte-01',
      userId: 'usr-rajesh-01',
      userName: 'Rajesh Sharma',
      userRole: 'owner',
      action: 'recorded payment',
      entityType: 'payment',
      entityId: 'pay-02',
      entityName: '₹1,50,000 for INV-2026-002',
      timestamp: '2026-10-25T11:00:00Z',
    },
  ],
  notifications: [
    {
      id: 'notif-01',
      companyId: 'comp-acrobyte-01',
      title: 'Overdue Project Alert',
      message: 'MedPulse Telemedicine App passed target due date (31 Oct 2026).',
      type: 'alert',
      read: false,
      createdAt: '2026-11-01T08:00:00Z',
      linkView: 'projects',
    },
    {
      id: 'notif-02',
      companyId: 'comp-acrobyte-01',
      title: 'Payment Received',
      message: 'Received ₹1,50,000 partial payment from Zenith Retail (INV-2026-002).',
      type: 'success',
      read: false,
      createdAt: '2026-10-25T11:05:00Z',
      linkView: 'payments',
    },
    {
      id: 'notif-03',
      companyId: 'comp-acrobyte-01',
      title: 'Overdue Invoice Reminder',
      message: 'Invoice INV-2026-003 for MedPulse Healthcare (₹2,36,000) is past due.',
      type: 'warning',
      read: false,
      createdAt: '2026-10-21T09:00:00Z',
      linkView: 'invoices',
    },
  ],
};

// Database helper functions
export class DatabaseService {
  private static getState(): DatabaseState {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to load database from localStorage, resetting to initial seed', e);
    }
    DatabaseService.saveState(INITIAL_SEED_DATA);
    return INITIAL_SEED_DATA;
  }

  public static saveState(state: DatabaseState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save database state to localStorage', e);
    }
    // Automatically replicate all data changes to Supabase PostgreSQL database
    SupabaseService.pushAllDataToSupabase(state).catch((err) => {
      console.debug('[Supabase Sync Trigger]', err);
    });
  }

  public static async pushAllToSupabase(): Promise<{ success: boolean; errors: string[] }> {
    const state = DatabaseService.getState();
    return SupabaseService.pushAllDataToSupabase(state);
  }

  public static async hydrateFromSupabase(companyId: string): Promise<boolean> {
    try {
      const cloudData = await SupabaseService.pullDataFromSupabase(companyId);
      if (!cloudData) return false;

      const state = DatabaseService.getState();
      let changed = false;

      if (cloudData.clients && cloudData.clients.length > 0) {
        state.clients = cloudData.clients.map((c: any) => ({
          id: c.id,
          companyId: c.company_id,
          name: c.name,
          organization: c.organization,
          email: c.email,
          phone: c.phone || '',
          address: c.address || '',
          notes: c.notes || '',
          status: c.status || 'active',
          createdAt: c.created_at,
          updatedAt: c.updated_at,
        }));
        changed = true;
      }

      if (cloudData.projects && cloudData.projects.length > 0) {
        state.projects = cloudData.projects.map((p: any) => ({
          id: p.id,
          companyId: p.company_id,
          clientId: p.client_id,
          name: p.name,
          description: p.description || '',
          budget: Number(p.budget),
          startDate: p.start_date,
          dueDate: p.due_date,
          managerId: p.manager_id || '',
          status: p.status || 'In Progress',
          progress: p.progress || 0,
          createdAt: p.created_at,
          updatedAt: p.updated_at,
        }));
        changed = true;
      }

      if (cloudData.tasks && cloudData.tasks.length > 0) {
        state.tasks = cloudData.tasks.map((t: any) => ({
          id: t.id,
          companyId: t.company_id,
          projectId: t.project_id,
          title: t.title,
          description: t.description || '',
          assigneeId: t.assignee_id || '',
          priority: t.priority || 'Medium',
          dueDate: t.due_date,
          status: t.status || 'To Do',
          createdAt: t.created_at,
          updatedAt: t.updated_at,
        }));
        changed = true;
      }

      if (cloudData.invoices && cloudData.invoices.length > 0) {
        state.invoices = cloudData.invoices.map((i: any) => ({
          id: i.id,
          companyId: i.company_id,
          clientId: i.client_id,
          projectId: i.project_id || undefined,
          invoiceNumber: i.invoice_number,
          issueDate: i.issue_date,
          dueDate: i.due_date,
          currency: i.currency || 'INR',
          currencySymbol: i.currency_symbol || '₹',
          items: i.items || [],
          subtotal: Number(i.subtotal),
          discountPercentage: Number(i.discount_percentage || 0),
          discountAmount: Number(i.discount_amount || 0),
          taxPercentage: Number(i.tax_percentage || 18),
          taxAmount: Number(i.tax_amount || 0),
          total: Number(i.total),
          status: i.status || 'Draft',
          notes: i.notes || '',
          createdAt: i.created_at,
          updatedAt: i.updated_at,
        }));
        changed = true;
      }

      if (cloudData.payments && cloudData.payments.length > 0) {
        state.payments = cloudData.payments.map((p: any) => ({
          id: p.id,
          companyId: p.company_id,
          invoiceId: p.invoice_id,
          amount: Number(p.amount),
          paymentDate: p.payment_date,
          method: p.method || 'Bank Transfer',
          reference: p.reference || '',
          notes: p.notes || '',
          createdAt: p.created_at,
        }));
        changed = true;
      }

      if (cloudData.expenses && cloudData.expenses.length > 0) {
        state.expenses = cloudData.expenses.map((e: any) => ({
          id: e.id,
          companyId: e.company_id,
          projectId: e.project_id || undefined,
          title: e.title,
          category: e.category,
          amount: Number(e.amount),
          expenseDate: e.expense_date,
          vendor: e.vendor,
          paymentMethod: e.payment_method || 'Credit Card',
          notes: e.notes || '',
          isVoided: Boolean(e.is_voided),
          createdAt: e.created_at,
        }));
        changed = true;
      }

      if (changed) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        return true;
      }

      return false;
    } catch (e) {
      console.warn('[DatabaseService] Failed to hydrate from Supabase:', e);
      return false;
    }
  }

  public static resetToSeedData(): DatabaseState {
    DatabaseService.saveState(INITIAL_SEED_DATA);
    return INITIAL_SEED_DATA;
  }

  // Authentication validation
  public static authenticate(email: string, password: string): {
    success: boolean;
    member?: CompanyMember;
    company?: Company;
    error?: string;
  } {
    const state = DatabaseService.getState();
    const cleanEmail = email.trim().toLowerCase();

    // Specific requested Admin Credentials
    if (cleanEmail === 'adarshmudenur9945@gmail.com') {
      if (password === 'Adarsh@123') {
        const member =
          state.members.find((m) => m.email.toLowerCase() === 'adarshmudenur9945@gmail.com') ||
          INITIAL_SEED_DATA.members[0];
        const company =
          state.companies.find((c) => c.id === member.companyId) || state.companies[0];
        return { success: true, member, company };
      } else {
        return { success: false, error: 'Incorrect password for this admin account.' };
      }
    }

    // Check if other members match with standard password
    const member = state.members.find((m) => m.email.toLowerCase() === cleanEmail);
    if (!member) {
      return {
        success: false,
        error: 'Invalid username or email address.',
      };
    }

    if (password === 'Adarsh@123' || password === 'admin123') {
      const company =
        state.companies.find((c) => c.id === member.companyId) || state.companies[0];
      return { success: true, member, company };
    }

    return { success: false, error: 'Incorrect password.' };
  }

  // Multi-tenant Company getter
  public static getCompany(companyId: string): Company | undefined {
    const state = DatabaseService.getState();
    return state.companies.find((c) => c.id === companyId);
  }

  public static getAllCompanies(): Company[] {
    const state = DatabaseService.getState();
    return state.companies;
  }

  public static updateCompany(company: Company): void {
    const state = DatabaseService.getState();
    const idx = state.companies.findIndex((c) => c.id === company.id);
    if (idx !== -1) {
      state.companies[idx] = company;
      DatabaseService.saveState(state);
    }
  }

  public static createCompany(company: Company, ownerMember: CompanyMember): void {
    const state = DatabaseService.getState();
    state.companies.push(company);
    state.members.push(ownerMember);
    DatabaseService.saveState(state);
  }

  // Members
  public static getMembers(companyId: string): CompanyMember[] {
    const state = DatabaseService.getState();
    return state.members.filter((m) => m.companyId === companyId);
  }

  public static addMember(member: CompanyMember): void {
    const state = DatabaseService.getState();
    state.members.push(member);
    DatabaseService.addActivity({
      companyId: member.companyId,
      userId: member.userId,
      userName: member.name,
      userRole: member.role,
      action: 'invited team member',
      entityType: 'team',
      entityId: member.id,
      entityName: member.name,
    });
    DatabaseService.saveState(state);
  }

  public static updateMember(member: CompanyMember): void {
    const state = DatabaseService.getState();
    const idx = state.members.findIndex((m) => m.id === member.id && m.companyId === member.companyId);
    if (idx !== -1) {
      state.members[idx] = member;
      DatabaseService.saveState(state);
    }
  }

  // Clients
  public static getClients(companyId: string): Client[] {
    const state = DatabaseService.getState();
    return state.clients.filter((c) => c.companyId === companyId);
  }

  public static addClient(client: Client, actorName: string, actorRole: UserRole): { success: boolean; error?: string } {
    const state = DatabaseService.getState();
    // Check duplicates by email or org within company
    const existing = state.clients.find(
      (c) =>
        c.companyId === client.companyId &&
        (c.email.trim().toLowerCase() === client.email.trim().toLowerCase() ||
          c.organization.trim().toLowerCase() === client.organization.trim().toLowerCase())
    );
    if (existing) {
      return { success: false, error: 'A client with this email or organization already exists in your company.' };
    }

    state.clients.unshift(client);
    DatabaseService.addActivity({
      companyId: client.companyId,
      userId: 'actor',
      userName: actorName,
      userRole: actorRole,
      action: 'created client',
      entityType: 'client',
      entityId: client.id,
      entityName: `${client.name} (${client.organization})`,
    });
    DatabaseService.saveState(state);
    return { success: true };
  }

  public static updateClient(client: Client, actorName: string, actorRole: UserRole): void {
    const state = DatabaseService.getState();
    const idx = state.clients.findIndex((c) => c.id === client.id && c.companyId === client.companyId);
    if (idx !== -1) {
      state.clients[idx] = { ...client, updatedAt: new Date().toISOString() };
      DatabaseService.addActivity({
        companyId: client.companyId,
        userId: 'actor',
        userName: actorName,
        userRole: actorRole,
        action: 'updated client',
        entityType: 'client',
        entityId: client.id,
        entityName: client.name,
      });
      DatabaseService.saveState(state);
    }
  }

  public static archiveClient(clientId: string, companyId: string, actorName: string, actorRole: UserRole): void {
    const state = DatabaseService.getState();
    const client = state.clients.find((c) => c.id === clientId && c.companyId === companyId);
    if (client) {
      client.status = client.status === 'archived' ? 'active' : 'archived';
      client.updatedAt = new Date().toISOString();
      DatabaseService.addActivity({
        companyId,
        userId: 'actor',
        userName: actorName,
        userRole: actorRole,
        action: client.status === 'archived' ? 'archived client' : 'restored client',
        entityType: 'client',
        entityId: client.id,
        entityName: client.name,
      });
      DatabaseService.saveState(state);
    }
  }

  // Projects
  public static getProjects(companyId: string): Project[] {
    const state = DatabaseService.getState();
    return state.projects.filter((p) => p.companyId === companyId);
  }

  public static addProject(project: Project, actorName: string, actorRole: UserRole): void {
    const state = DatabaseService.getState();
    state.projects.unshift(project);
    DatabaseService.addActivity({
      companyId: project.companyId,
      userId: 'actor',
      userName: actorName,
      userRole: actorRole,
      action: 'created project',
      entityType: 'project',
      entityId: project.id,
      entityName: project.name,
    });
    DatabaseService.saveState(state);
  }

  public static updateProject(project: Project, actorName: string, actorRole: UserRole): void {
    const state = DatabaseService.getState();
    const idx = state.projects.findIndex((p) => p.id === project.id && p.companyId === project.companyId);
    if (idx !== -1) {
      state.projects[idx] = { ...project, updatedAt: new Date().toISOString() };
      DatabaseService.addActivity({
        companyId: project.companyId,
        userId: 'actor',
        userName: actorName,
        userRole: actorRole,
        action: 'updated project',
        entityType: 'project',
        entityId: project.id,
        entityName: project.name,
      });
      DatabaseService.saveState(state);
    }
  }

  public static archiveProject(projectId: string, companyId: string, actorName: string, actorRole: UserRole): void {
    const state = DatabaseService.getState();
    const prj = state.projects.find((p) => p.id === projectId && p.companyId === companyId);
    if (prj) {
      prj.status = prj.status === 'Cancelled' ? 'In Progress' : 'Cancelled';
      prj.updatedAt = new Date().toISOString();
      DatabaseService.addActivity({
        companyId,
        userId: 'actor',
        userName: actorName,
        userRole: actorRole,
        action: prj.status === 'Cancelled' ? 'cancelled project' : 'reactivated project',
        entityType: 'project',
        entityId: prj.id,
        entityName: prj.name,
      });
      DatabaseService.saveState(state);
    }
  }

  // Tasks
  public static getTasks(companyId: string): Task[] {
    const state = DatabaseService.getState();
    return state.tasks.filter((t) => t.companyId === companyId);
  }

  public static addTask(task: Task, actorName: string, actorRole: UserRole): void {
    const state = DatabaseService.getState();
    state.tasks.unshift(task);
    DatabaseService.addActivity({
      companyId: task.companyId,
      userId: 'actor',
      userName: actorName,
      userRole: actorRole,
      action: 'created task',
      entityType: 'task',
      entityId: task.id,
      entityName: task.title,
    });
    DatabaseService.saveState(state);
  }

  public static updateTask(task: Task, actorName: string, actorRole: UserRole): void {
    const state = DatabaseService.getState();
    const idx = state.tasks.findIndex((t) => t.id === task.id && t.companyId === task.companyId);
    if (idx !== -1) {
      state.tasks[idx] = { ...task, updatedAt: new Date().toISOString() };
      DatabaseService.addActivity({
        companyId: task.companyId,
        userId: 'actor',
        userName: actorName,
        userRole: actorRole,
        action: `updated task to "${task.status}"`,
        entityType: 'task',
        entityId: task.id,
        entityName: task.title,
      });
      DatabaseService.saveState(state);
    }
  }

  public static addTaskWorkNote(taskId: string, companyId: string, note: { authorId: string; authorName: string; content: string }): void {
    const state = DatabaseService.getState();
    const task = state.tasks.find((t) => t.id === taskId && t.companyId === companyId);
    if (task) {
      if (!task.workNotes) task.workNotes = [];
      task.workNotes.push({
        id: 'wn-' + Date.now(),
        taskId,
        authorId: note.authorId,
        authorName: note.authorName,
        content: note.content,
        createdAt: new Date().toISOString(),
      });
      task.updatedAt = new Date().toISOString();
      DatabaseService.addActivity({
        companyId,
        userId: note.authorId,
        userName: note.authorName,
        userRole: 'employee',
        action: 'added work note',
        entityType: 'task',
        entityId: task.id,
        entityName: task.title,
      });
      DatabaseService.saveState(state);
    }
  }

  public static deleteTask(taskId: string, companyId: string): void {
    const state = DatabaseService.getState();
    state.tasks = state.tasks.filter((t) => !(t.id === taskId && t.companyId === companyId));
    DatabaseService.saveState(state);
  }

  // Invoices
  public static getInvoices(companyId: string): Invoice[] {
    const state = DatabaseService.getState();
    return state.invoices.filter((i) => i.companyId === companyId);
  }

  public static addInvoice(invoice: Invoice, actorName: string, actorRole: UserRole): void {
    const state = DatabaseService.getState();
    state.invoices.unshift(invoice);
    DatabaseService.addActivity({
      companyId: invoice.companyId,
      userId: 'actor',
      userName: actorName,
      userRole: actorRole,
      action: `created invoice ${invoice.invoiceNumber}`,
      entityType: 'invoice',
      entityId: invoice.id,
      entityName: invoice.invoiceNumber,
    });
    DatabaseService.saveState(state);
  }

  public static updateInvoice(invoice: Invoice, actorName: string, actorRole: UserRole): void {
    const state = DatabaseService.getState();
    const idx = state.invoices.findIndex((i) => i.id === invoice.id && i.companyId === invoice.companyId);
    if (idx !== -1) {
      state.invoices[idx] = { ...invoice, updatedAt: new Date().toISOString() };
      DatabaseService.addActivity({
        companyId: invoice.companyId,
        userId: 'actor',
        userName: actorName,
        userRole: actorRole,
        action: `updated invoice ${invoice.invoiceNumber}`,
        entityType: 'invoice',
        entityId: invoice.id,
        entityName: invoice.invoiceNumber,
      });
      DatabaseService.saveState(state);
    }
  }

  public static deleteInvoice(invoiceId: string, companyId: string): void {
    const state = DatabaseService.getState();
    state.invoices = state.invoices.filter((i) => !(i.id === invoiceId && i.companyId === companyId));
    // Also remove orphaned payments
    state.payments = state.payments.filter((p) => !(p.invoiceId === invoiceId && p.companyId === companyId));
    DatabaseService.saveState(state);
  }

  // Payments
  public static getPayments(companyId: string): Payment[] {
    const state = DatabaseService.getState();
    return state.payments.filter((p) => p.companyId === companyId);
  }

  public static recordPayment(
    payment: Payment,
    actorName: string,
    actorRole: UserRole
  ): { success: boolean; error?: string } {
    const state = DatabaseService.getState();
    const invoice = state.invoices.find((i) => i.id === payment.invoiceId && i.companyId === payment.companyId);
    if (!invoice) {
      return { success: false, error: 'Target invoice not found in this company workspace.' };
    }

    if (payment.amount <= 0) {
      return { success: false, error: 'Payment amount must be greater than zero.' };
    }

    // Calculate existing valid payments
    const existingPayments = state.payments.filter(
      (p) => p.invoiceId === payment.invoiceId && p.companyId === payment.companyId
    );
    const alreadyPaid = existingPayments.reduce((sum, p) => sum + p.amount, 0);
    const outstanding = Math.max(0, invoice.total - alreadyPaid);

    if (payment.amount > outstanding + 0.01) {
      return {
        success: false,
        error: `Payment amount (${invoice.currencySymbol}${payment.amount.toLocaleString()}) cannot exceed outstanding balance of ${invoice.currencySymbol}${outstanding.toLocaleString()}.`,
      };
    }

    state.payments.unshift(payment);

    // Recalculate invoice status
    const newTotalPaid = alreadyPaid + payment.amount;
    if (newTotalPaid >= invoice.total - 0.01) {
      invoice.status = 'Paid';
    } else if (newTotalPaid > 0) {
      invoice.status = 'Partially Paid';
    }
    invoice.updatedAt = new Date().toISOString();

    DatabaseService.addActivity({
      companyId: payment.companyId,
      userId: 'actor',
      userName: actorName,
      userRole: actorRole,
      action: `recorded payment of ${invoice.currencySymbol}${payment.amount.toLocaleString()}`,
      entityType: 'payment',
      entityId: payment.id,
      entityName: `Payment for ${invoice.invoiceNumber}`,
    });

    DatabaseService.saveState(state);
    return { success: true };
  }

  public static deletePayment(paymentId: string, companyId: string): void {
    const state = DatabaseService.getState();
    const payment = state.payments.find((p) => p.id === paymentId && p.companyId === companyId);
    if (!payment) return;

    state.payments = state.payments.filter((p) => p.id !== paymentId);

    // Recalculate invoice status
    const invoice = state.invoices.find((i) => i.id === payment.invoiceId && i.companyId === companyId);
    if (invoice) {
      const remainingPayments = state.payments.filter((p) => p.invoiceId === invoice.id);
      const paid = remainingPayments.reduce((sum, p) => sum + p.amount, 0);
      const isPastDue = new Date(invoice.dueDate) < new Date();
      if (paid >= invoice.total - 0.01) {
        invoice.status = 'Paid';
      } else if (paid > 0) {
        invoice.status = 'Partially Paid';
      } else if (isPastDue) {
        invoice.status = 'Overdue';
      } else {
        invoice.status = 'Sent';
      }
      invoice.updatedAt = new Date().toISOString();
    }

    DatabaseService.saveState(state);
  }

  // Expenses
  public static getExpenses(companyId: string): Expense[] {
    const state = DatabaseService.getState();
    return state.expenses.filter((e) => e.companyId === companyId && !e.isVoided);
  }

  public static getAllExpensesIncludingVoided(companyId: string): Expense[] {
    const state = DatabaseService.getState();
    return state.expenses.filter((e) => e.companyId === companyId);
  }

  public static addExpense(expense: Expense, actorName: string, actorRole: UserRole): { success: boolean; error?: string } {
    if (expense.amount <= 0) {
      return { success: false, error: 'Expense amount must be greater than zero.' };
    }
    const state = DatabaseService.getState();
    state.expenses.unshift(expense);
    DatabaseService.addActivity({
      companyId: expense.companyId,
      userId: 'actor',
      userName: actorName,
      userRole: actorRole,
      action: `recorded expense of ₹${expense.amount.toLocaleString()}`,
      entityType: 'expense',
      entityId: expense.id,
      entityName: expense.title,
    });
    DatabaseService.saveState(state);
    return { success: true };
  }

  public static updateExpense(expense: Expense, actorName: string, actorRole: UserRole): void {
    const state = DatabaseService.getState();
    const idx = state.expenses.findIndex((e) => e.id === expense.id && e.companyId === expense.companyId);
    if (idx !== -1) {
      state.expenses[idx] = expense;
      DatabaseService.addActivity({
        companyId: expense.companyId,
        userId: 'actor',
        userName: actorName,
        userRole: actorRole,
        action: `updated expense ${expense.title}`,
        entityType: 'expense',
        entityId: expense.id,
        entityName: expense.title,
      });
      DatabaseService.saveState(state);
    }
  }

  public static voidExpense(expenseId: string, companyId: string, actorName: string, actorRole: UserRole): void {
    const state = DatabaseService.getState();
    const exp = state.expenses.find((e) => e.id === expenseId && e.companyId === companyId);
    if (exp) {
      exp.isVoided = true;
      DatabaseService.addActivity({
        companyId,
        userId: 'actor',
        userName: actorName,
        userRole: actorRole,
        action: `voided expense ${exp.title}`,
        entityType: 'expense',
        entityId: exp.id,
        entityName: exp.title,
      });
      DatabaseService.saveState(state);
    }
  }

  // Activities
  public static getActivities(companyId: string, limit = 15): ActivityLog[] {
    const state = DatabaseService.getState();
    return state.activities
      .filter((a) => a.companyId === companyId)
      .slice(0, limit);
  }

  private static addActivity(activity: Omit<ActivityLog, 'id' | 'timestamp'>): void {
    const state = DatabaseService.getState();
    state.activities.unshift({
      ...activity,
      id: 'act-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString(),
    });
    // Keep max 100 activities
    if (state.activities.length > 100) {
      state.activities = state.activities.slice(0, 100);
    }
  }

  // Notifications
  public static getNotifications(companyId: string): NotificationItem[] {
    const state = DatabaseService.getState();
    return state.notifications.filter((n) => n.companyId === companyId);
  }

  public static markNotificationRead(id: string): void {
    const state = DatabaseService.getState();
    const item = state.notifications.find((n) => n.id === id);
    if (item) {
      item.read = true;
      DatabaseService.saveState(state);
    }
  }

  public static markAllNotificationsRead(companyId: string): void {
    const state = DatabaseService.getState();
    state.notifications.forEach((n) => {
      if (n.companyId === companyId) n.read = true;
    });
    DatabaseService.saveState(state);
  }

  // Financial Calculations & Aggregations
  public static getInvoiceFinancials(invoice: Invoice, companyId: string): {
    total: number;
    paidAmount: number;
    outstandingBalance: number;
    status: string;
  } {
    const state = DatabaseService.getState();
    const payments = state.payments.filter(
      (p) => p.invoiceId === invoice.id && p.companyId === companyId
    );
    const paidAmount = payments.reduce((sum, p) => sum + p.amount, 0);
    const outstandingBalance = Math.max(0, invoice.total - paidAmount);

    let status = invoice.status;
    const isPastDue = new Date(invoice.dueDate) < new Date();

    if (paidAmount >= invoice.total - 0.01) {
      status = 'Paid';
    } else if (paidAmount > 0) {
      status = 'Partially Paid';
    } else if (isPastDue && invoice.status !== 'Draft' && invoice.status !== 'Cancelled') {
      status = 'Overdue';
    }

    return {
      total: invoice.total,
      paidAmount,
      outstandingBalance,
      status,
    };
  }

  // Dashboard Aggregates based on real database records
  public static getDashboardMetrics(companyId: string, startDate?: string, endDate?: string) {
    const state = DatabaseService.getState();

    const clients = state.clients.filter((c) => c.companyId === companyId && c.status !== 'archived');
    const projects = state.projects.filter((p) => p.companyId === companyId);
    const activeProjects = projects.filter((p) => p.status === 'In Progress' || p.status === 'Planned');
    const completedProjects = projects.filter((p) => p.status === 'Completed');

    const tasks = state.tasks.filter((t) => t.companyId === companyId);
    const openTasks = tasks.filter((t) => t.status !== 'Completed');
    const now = new Date();
    const overdueTasks = tasks.filter(
      (t) => t.status !== 'Completed' && new Date(t.dueDate) < now
    );
    const unassignedTasks = tasks.filter((t) => !t.assigneeId && t.status !== 'Completed');

    // Invoices and date filtering
    let invoices = state.invoices.filter((i) => i.companyId === companyId && i.status !== 'Cancelled');
    if (startDate && endDate) {
      invoices = invoices.filter((i) => i.issueDate >= startDate && i.issueDate <= endDate);
    }
    const totalInvoicesIssued = invoices.reduce((sum, i) => sum + i.total, 0);

    // Payments received (Actual cash collected)
    let payments = state.payments.filter((p) => p.companyId === companyId);
    if (startDate && endDate) {
      payments = payments.filter((p) => p.paymentDate >= startDate && p.paymentDate <= endDate);
    }
    const totalPaymentsReceived = payments.reduce((sum, p) => sum + p.amount, 0);

    // Outstanding payments across all non-cancelled, non-draft invoices
    const allValidInvoices = state.invoices.filter(
      (i) => i.companyId === companyId && i.status !== 'Cancelled' && i.status !== 'Draft'
    );
    let totalOutstanding = 0;
    allValidInvoices.forEach((inv) => {
      const invPayments = state.payments.filter((p) => p.invoiceId === inv.id);
      const paid = invPayments.reduce((s, p) => s + p.amount, 0);
      totalOutstanding += Math.max(0, inv.total - paid);
    });

    // Expenses
    let expenses = state.expenses.filter((e) => e.companyId === companyId && !e.isVoided);
    if (startDate && endDate) {
      expenses = expenses.filter((e) => e.expenseDate >= startDate && e.expenseDate <= endDate);
    }
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    // Net operating cash flow estimate
    const netCashFlow = totalPaymentsReceived - totalExpenses;

    return {
      totalClients: clients.length,
      activeProjects: activeProjects.length,
      completedProjects: completedProjects.length,
      totalProjects: projects.length,
      openTasks: openTasks.length,
      overdueTasks: overdueTasks.length,
      unassignedTasks: unassignedTasks.length,
      totalTasks: tasks.length,
      totalInvoicesIssued,
      totalPaymentsReceived,
      totalOutstanding,
      totalExpenses,
      netCashFlow,
    };
  }
}
