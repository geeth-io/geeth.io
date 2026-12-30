// The parts of the ERP. The pages, the structured data and llms.txt are made from this list, so a change here shows
// everywhere. "state" is a promise to visitors: change it only when the product has changed.

export type State = 'preview' | 'building' | 'planned';
export const STATES: Record<State, { label: string; says: string }> = {
  preview: { label: 'In preview', says: 'Works today. We show it in a demo and set it up with early customers.' },
  building: { label: 'In development', says: 'Parts of it work. The rest is being built now.' },
  planned: { label: 'Planned', says: 'Designed, not built yet.' },
};

export interface Area {
  slug: string;
  name: string;
  icon: string;
  state: State;
  /** One line for cards and lists. */
  says: string;
  title: string;
  description: string;
  lead: string;
  /** What works, and what comes next. */
  today: string[];
  next: string[];
  /** One piece of work from start to end, across the parts of the ERP. */
  flow: { title: string; steps: [name: string, says: string][] };
  /** What the parts share, so that nothing is typed twice. */
  shares: [slug: string, says: string][];
  questions: [question: string, answer: string][];
}

export const AREAS: Area[] = [
  {
    slug: 'finance', name: 'Finance', icon: 'cash-flow', state: 'preview',
    says: 'Transactions, receipts, bank statements and invoices in one place.',
    title: 'Finance software with receipt scanning',
    description: 'Record transactions, scan receipts, match bank statements and send invoices. See what works today in GEETH IO Finance.',
    lead: 'Take a photo of a receipt, drop in a bank statement, send an invoice. Finance puts the three together, so you always know where the money is.',
    today: [
      'Record, edit, import and export transactions',
      'Scan receipts from the camera or a file, then check what was read before it is saved',
      'Scan a bank statement, check its balance and match its lines with your receipts',
      'Make invoices, save them as PDF or email them, and see which are unpaid, overdue or paid',
      'Keep contacts, several companies, their banks and cards, and your categories',
      'List products and services, and see which stock is low or out',
      'Log trips and miles for each vehicle',
    ],
    next: ['Approval of expenses', 'Projects and budgets', 'Cash forecasts'],
    flow: { title: 'From a receipt to a matched payment', steps: [['Scan', 'A photo of the receipt becomes a date, a shop, an amount and a tax.'], ['Check', 'You see the photo beside what was read, and correct it.'], ['Book', 'It becomes a transaction with a category.'], ['Match', 'The bank statement comes in, and the payment finds its receipt.']] },
    shares: [['accounting', 'Every transaction is ready for the books'], ['projects', 'Costs belong to the project that caused them'], ['crm', 'Invoices use the customers you already have']],
    questions: [
      ['Does the receipt scanner save things by itself?', 'No. It suggests what it has read, and a person confirms it before it is saved.'],
      ['Can I bring in my bank transactions?', 'Yes. You can import transactions and bank statements as files. A direct connection to banks is not available yet.'],
    ],
  },
  {
    slug: 'accounting', name: 'Accounting', icon: 'ledger', state: 'building',
    says: 'Books that follow from the work, for one company or several.',
    title: 'Accounting that follows from daily work',
    description: 'Accounting in GEETH IO: several companies and account categories today, with a general ledger and reports in development.',
    lead: 'Good books are a result, not an extra job. When sales, purchases and payroll are recorded properly, most entries already exist.',
    today: ['Several companies side by side', 'Categories and subcategories that every company shares', 'Bank statement lines matched with receipts', 'Invoices marked as unpaid, partly paid, overdue, paid or refunded'],
    next: ['A chart of accounts and a general ledger', 'Closing a month, with a list of what is still open', 'Balance sheet, profit and loss, and cash flow', 'Receivables and payables by age'],
    flow: { title: 'From a sale to the report', steps: [['Sell', 'An invoice goes out.'], ['Post', 'It raises income and what the customer owes.'], ['Settle', 'The payment arrives and closes the invoice.'], ['Close', 'At the end of the month the open items are listed, and the books are closed.']] },
    shares: [['finance', 'Transactions and statements come from Finance'], ['payroll', 'Wages and taxes arrive as entries'], ['supply-chain', 'Goods in and out change the value of stock']],
    questions: [
      ['Does GEETH IO replace my accountant?', 'No. It keeps the records in order, so that your accountant spends time on advice and not on collecting papers.'],
      ['Is the general ledger ready?', 'Not yet. It is in development. Today you can record, categorise and match transactions for several companies.'],
    ],
  },
  {
    slug: 'payroll', name: 'Payroll', icon: 'payroll', state: 'building',
    says: 'From approved hours to a payslip people understand.',
    title: 'Payroll from hours to payslips',
    description: 'Timesheets, and payslips with provident fund and tax for teams in India, work today in GEETH IO. Payroll for other places is in development.',
    lead: 'Payroll goes wrong when hours, contracts and leave live in three places. Here they are one record, and every payslip explains how its number came about.',
    today: [
      'Payslips for employees in India, with allowances, provident fund, pension and income tax',
      'Totals for the month and the year so far',
      'A PDF of each payslip with your logo',
      'A record of how and when each one was paid, also when the money was sent in US dollars',
      'Each payslip goes from draft to finalized to paid',
    ],
    next: ['A pay run for everyone at once, with a check before anything is paid', 'Pay worked out from approved timesheets', 'Overtime and bonuses as rules you can read', 'More countries, one at a time'],
    flow: { title: 'From hours to a payslip', steps: [['Record', 'People fill in their hours.'], ['Approve', 'Their manager approves the week.'], ['Calculate', 'Pay is worked out from the contract, the hours and the leave.'], ['Explain', 'The payslip shows every step of the calculation.']] },
    shares: [['hrms', 'Contracts, leave and managers come from HRMS'], ['accounting', 'The pay run becomes entries in the books'], ['projects', 'Hours count toward the project']],
    questions: [
      ['Which countries does it support?', 'Payslips are made for India today. Rules differ by place and change often, so we add countries one at a time and say which ones are ready.'],
      ['Can GEETH IO file payroll taxes?', 'Not today. It shows the amounts on the payslip. The filing itself stays with you or your accountant.'],
    ],
  },
  {
    slug: 'hrms', name: 'HRMS', icon: 'people', state: 'building',
    says: 'People, teams, time and hiring in one record.',
    title: 'HRMS: people, time and hiring in one record',
    description: 'GEETH IO HRMS keeps people, teams, time and leave in one record that payroll and projects can use. See what is built and what is next.',
    lead: 'A person joins once, and every part of the company knows: payroll, projects, equipment and access. When they change teams, that also happens once.',
    today: ['Timesheets by week or month, with an approver and an approval status', 'Days marked as present, from home, leave, sick or holiday', 'Totals of hours, working days, leave days and overtime', 'A note on each day of which company it is billed to', 'Employee records that payslips use'],
    next: ['Hiring, from the opening to the offer', 'Onboarding lists for each role', 'Leave with balances and approvals', 'Goals and reviews'],
    flow: { title: 'From a candidate to a colleague', steps: [['Open', 'A team asks for a role, with a budget.'], ['Hire', 'Candidates move through interviews to an offer.'], ['Welcome', 'The first-week list goes to IT, payroll and the manager.'], ['Grow', 'Goals, leave and changes stay in one record.']] },
    shares: [['payroll', 'Contracts and leave decide the pay'], ['projects', 'Teams and skills help to plan the work'], ['devops', 'Access starts and ends with the job']],
    questions: [
      ['Is HRMS different from payroll?', 'HRMS is about people and their work: teams, time, leave and hiring. Payroll works out what they are paid. In GEETH IO both use the same record.'],
      ['Do you also help to find people?', 'Yes. GEETH offers recruitment as a service through GEETH Consulting, separate from the software.'],
    ],
  },
  {
    slug: 'supply-chain', name: 'Supply chain', icon: 'forklift', state: 'planned',
    says: 'Buying, stock, warehouses and deliveries in one chain.',
    title: 'Supply chain: buying, stock and delivery',
    description: 'How GEETH IO will connect purchasing, stock, warehouses and deliveries with finance. The supply chain module is planned, not built yet.',
    lead: 'A late delivery is a finance problem, a customer problem and a planning problem at the same time. The supply chain belongs in the same system as all three.',
    today: [],
    next: ['Suppliers, price lists and purchase orders', 'Stock by place, batch and serial number', 'Receiving, picking and shipping with a phone as the scanner', 'Reorder points that learn from what was sold', 'Bills of material for simple assembly'],
    flow: { title: 'From an empty shelf to a paid supplier', steps: [['Notice', 'Stock falls below its point.'], ['Order', 'A purchase order is suggested, and a person sends it.'], ['Receive', 'The goods are scanned in, and the stock is right again.'], ['Pay', 'Order, delivery and bill are compared before money leaves.']] },
    shares: [['finance', 'Bills are checked against orders and deliveries'], ['crm', 'Sales know what is on the shelf'], ['accounting', 'The value of stock is always in the books']],
    questions: [
      ['Can I use the supply chain module today?', 'No. It is planned. If you need it, tell us how your warehouse works, because early customers shape what we build first.'],
      ['Can Maya build a stock app until then?', 'For a simple list of products and movements, yes. We tell you in a demo whether it fits your case.'],
    ],
  },
  {
    slug: 'crm', name: 'Customers and service', icon: 'handshake', state: 'building',
    says: 'Leads, customers and requests, next to orders and invoices.',
    title: 'CRM and service next to your invoices',
    description: 'Customers, leads and service requests beside orders and invoices. The GEETH IO CRM is in development. See what is there and what is next.',
    lead: 'Before you call a customer, you want to know three things: what they bought, what they owe and what they are waiting for. That is one page here.',
    today: ['Contacts, shared with Finance', 'A list of products and services'],
    next: ['Leads and deals on a board', 'Quotes that become invoices', 'Service requests with times to answer', 'A help area where customers see their own requests'],
    flow: { title: 'From a question to a happy customer', steps: [['Ask', 'Someone writes, and a request opens.'], ['Know', 'Their orders, invoices and past requests are beside it.'], ['Solve', 'It goes to the right person, with a time to answer.'], ['Learn', 'Requests that come back show what to fix.']] },
    shares: [['finance', 'Open invoices show on the customer'], ['supply-chain', 'Delivery dates come from the warehouse'], ['projects', 'A request can become a task']],
    questions: [
      ['Does it include a service desk?', 'Service requests are planned as part of this module. They are not ready yet.'],
      ['Can I import my contacts?', 'We help with that when we set up the system. Tell us which program they are in.'],
    ],
  },
  {
    slug: 'projects', name: 'Project management', icon: 'kanban', state: 'building',
    says: 'Stories, boards and timelines tied to time and cost.',
    title: 'Project management tied to time and cost',
    description: 'Stories, boards and timelines that know their hours and costs. Project management is being built into Maya. See what is there today.',
    lead: 'Most project tools know what is done. Few know what it cost. Here a task has hours and expenses, and a project has a result.',
    today: ['A Gantt chart with tasks and subtasks, to place in any app', 'Hours billed to a company, from timesheets'],
    next: ['Stories inside Maya, beside the app they describe', 'Boards with lists you name yourself', 'Hours from timesheets on each task', 'Budgets and actual costs', 'Planning by team and skill', 'Invoices from finished work'],
    flow: { title: 'From an idea to an invoice', steps: [['Write', 'A story says who needs what, and why.'], ['Plan', 'It gets a person, a date and an estimate.'], ['Build', 'The app and its story stay side by side.'], ['Bill', 'Hours and costs become an invoice.']] },
    shares: [['payroll', 'Hours are recorded once'], ['finance', 'Expenses count toward the budget'], ['devops', 'A finished story leads to its release']],
    questions: [
      ['Will it be only for software teams?', 'No. Boards and timelines are meant for any project. Software teams will also get the link to their app and its releases.'],
      ['Will I need Maya for it?', 'It is part of Maya, so both share one sign-in. You will not have to build an app to plan a project.'],
    ],
  },
  {
    slug: 'devops', name: 'DevOps', icon: 'pipeline', state: 'building',
    says: 'From a finished screen to a running app, step by step.',
    title: 'DevOps automation for the apps you build',
    description: 'Put an app online in your own AWS account in five guided steps, without a terminal. More of DevOps in GEETH IO is in development.',
    lead: 'Building an app is half of the way. Someone has to test it, release it and bring it back when something breaks. DevOps makes that a list you can follow.',
    today: ['A guided setup in five steps: choose a cloud, connect keys, pick a plan, check the cost, launch', 'Apps that run in your own Amazon Web Services account', 'Help with creating the keys, and checks before they are used'],
    next: ['Separate places to try, check and run', 'Checks before every release', 'One step back to the version before', 'Logs and alerts in words, not codes', 'Microsoft Azure and Google Cloud'],
    flow: { title: 'From a change to a release', steps: [['Change', 'Someone moves a field and saves.'], ['Check', 'The app is built and tested by itself.'], ['Approve', 'A person sees the difference and agrees.'], ['Release', 'It goes live, and the version before stays ready.']] },
    shares: [['projects', 'Every release names its stories'], ['hrms', 'Who may release depends on the role'], ['crm', 'Customers hear when their request is solved']],
    questions: [
      ['Do I need to know servers?', 'Not for the guided steps. If you do know them, you can look at everything that runs.'],
      ['Where do the apps run?', 'In your own AWS account today, so you see the costs and keep control. Microsoft Azure and Google Cloud are planned.'],
    ],
  },
];

export const area = (slug: string) => AREAS.find((one) => one.slug === slug)!;

/** What an area covers in the words that people know from other systems. */
export const MOVES: { from: string; often: string; look: string; slugs: string[] }[] = [
  { from: 'Oracle', often: 'Finance, purchasing and HR for large companies, often with a database team beside it', look: 'Which modules are really used, and which reports the auditors need', slugs: ['finance', 'accounting', 'hrms', 'supply-chain'] },
  { from: 'SAP', often: 'Finance, production and logistics with deep, company-wide processes', look: 'Processes changed for you over the years: which still help, and which are habit', slugs: ['accounting', 'supply-chain', 'finance'] },
  { from: 'Microsoft Dynamics', often: 'Finance, sales and service close to Office documents', look: 'Spreadsheets and approvals that grew around the system', slugs: ['finance', 'crm', 'projects'] },
  { from: 'Zoho', often: 'Many small apps for sales, books, people and projects', look: 'Customers and products that exist in several apps, and which copy is right', slugs: ['crm', 'finance', 'projects', 'hrms'] },
  { from: 'ServiceNow', often: 'Requests, incidents, changes and approvals for IT and other teams', look: 'The catalogue of requests, and who answers which one within what time', slugs: ['crm', 'devops', 'projects'] },
  { from: 'Salesforce', often: 'Leads, deals, customers and service', look: 'Fields and stages that people fill in, and those they skip', slugs: ['crm', 'finance'] },
  { from: 'Workday', often: 'People, pay and planning', look: 'Contracts, balances of leave and the history of pay', slugs: ['hrms', 'payroll'] },
  { from: 'NetSuite', often: 'Accounting, stock and orders for growing companies', look: 'Open orders and invoices on the day you change over', slugs: ['accounting', 'supply-chain', 'finance'] },
  { from: 'Odoo', often: 'Open-source modules for nearly every part of a business', look: 'Your own modules, and what they do that a standard one does not', slugs: ['finance', 'supply-chain', 'crm'] },
  { from: 'QuickBooks', often: 'Bookkeeping, invoices and payroll for small companies', look: 'What happens outside of it: stock, projects and approvals', slugs: ['finance', 'accounting', 'payroll'] },
];
export const NOT_AFFILIATED = 'All product names and trademarks belong to their owners. GEETH is not affiliated with these companies, and they do not endorse this website.';
