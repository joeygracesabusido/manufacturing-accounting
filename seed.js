const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // 1. Create or Update Company
  const company = await prisma.company.upsert({
    where: { id: 'default-company-id' }, // Using a fixed ID for seeding consistency
    update: {},
    create: {
      id: 'default-company-id',
      name: 'Industrial Accounting Demo Co.',
      currency: 'PHP',
      email: 'contact@demo-industrial.com',
    }
  });

  // 2. Create Admin User
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {
      password: hashedPassword,
      companyId: company.id,
    },
    create: {
      email: 'admin@demo.com',
      password: hashedPassword,
      name: 'System Admin',
      role: 'ADMIN',
      companyId: company.id,
    }
  });

  console.log('Admin user created/updated: admin@demo.com / admin123');

  // 3. Create Comprehensive Chart of Accounts (Industrial/Manufacturing)
  const accounts = [
    // ASSETS - 1000 series
    { code: '1000', name: 'Cash in Bank - Peso', type: 'ASSET', subType: 'Current Asset' },
    { code: '1005', name: 'Cash in Bank - Dollar (PNB)', type: 'ASSET', subType: 'Current Asset' },
    { code: '1010', name: 'Petty Cash Fund', type: 'ASSET', subType: 'Current Asset' },
    { code: '1100', name: 'Accounts Receivable - Trade', type: 'ASSET', subType: 'Current Asset' },
    { code: '1110', name: 'Accounts Receivable - Others', type: 'ASSET', subType: 'Current Asset' },
    { code: '1120', name: 'Allowance for Bad Debts', type: 'ASSET', subType: 'Current Asset' },
    { code: '1200', name: 'Inventory - Raw Materials', type: 'ASSET', subType: 'Current Asset' },
    { code: '1210', name: 'Inventory - Work in Process', type: 'ASSET', subType: 'Current Asset' },
    { code: '1220', name: 'Inventory - Finished Goods', type: 'ASSET', subType: 'Current Asset' },
    { code: '1300', name: 'Input VAT', type: 'ASSET', subType: 'Current Asset' },
    { code: '1310', name: 'Prepaid Expenses', type: 'ASSET', subType: 'Current Asset' },
    { code: '1400', name: 'Deposits', type: 'ASSET', subType: 'Current Asset' },
    { code: '1500', name: 'Property, Plant & Equipment', type: 'ASSET', subType: 'Fixed Asset' },
    { code: '1510', name: 'Accumulated Depreciation - PPE', type: 'ASSET', subType: 'Fixed Asset' },
    { code: '1600', name: 'Intangible Assets', type: 'ASSET', subType: 'Fixed Asset' },
    
    // LIABILITIES - 2000 series
    { code: '2000', name: 'Accounts Payable - Trade', type: 'LIABILITY', subType: 'Current Liability' },
    { code: '2010', name: 'Accounts Payable - Others', type: 'LIABILITY', subType: 'Current Liability' },
    { code: '2020', name: 'Accrued Expenses', type: 'LIABILITY', subType: 'Current Liability' },
    { code: '2030', name: 'Output VAT', type: 'LIABILITY', subType: 'Current Liability' },
    { code: '2040', name: 'Withholding Tax Payable', type: 'LIABILITY', subType: 'Current Liability' },
    { code: '2050', name: 'SSS Premium Payable', type: 'LIABILITY', subType: 'Current Liability' },
    { code: '2060', name: 'PhilHealth Payable', type: 'LIABILITY', subType: 'Current Liability' },
    { code: '2070', name: 'PAG-IBIG Payable', type: 'LIABILITY', subType: 'Current Liability' },
    { code: '2080', name: 'Income Tax Payable', type: 'LIABILITY', subType: 'Current Liability' },
    { code: '2100', name: 'Loans Payable', type: 'LIABILITY', subType: 'Non-Current Liability' },
    { code: '2200', name: 'Deferred Tax Liability', type: 'LIABILITY', subType: 'Non-Current Liability' },
    
    // EQUITY - 3000 series
    { code: '3000', name: 'Owner\'s Equity', type: 'EQUITY', subType: 'Capital' },
    { code: '3010', name: 'Common Stock', type: 'EQUITY', subType: 'Capital' },
    { code: '3020', name: 'Retained Earnings', type: 'EQUITY', subType: 'Capital' },
    { code: '3030', name: 'Appropriation of Retained Earnings', type: 'EQUITY', subType: 'Capital' },
    { code: '3100', name: 'Treasury Stock', type: 'EQUITY', subType: 'Capital' },
    
    // REVENUE - 4000 series
    { code: '4000', name: 'Sales Revenue', type: 'REVENUE', subType: 'Operating Revenue' },
    { code: '4010', name: 'Sales Discount', type: 'REVENUE', subType: 'Sales Deductions' },
    { code: '4020', name: 'Sales Returns and Allowances', type: 'REVENUE', subType: 'Sales Deductions' },
    { code: '4030', name: 'Service Income', type: 'REVENUE', subType: 'Operating Revenue' },
    { code: '4040', name: 'Freight Income', type: 'REVENUE', subType: 'Other Income' },
    { code: '4050', name: 'Interest Income', type: 'REVENUE', subType: 'Other Income' },
    { code: '4060', name: 'Forex Gain', type: 'REVENUE', subType: 'Other Income' },
    { code: '4070', name: 'Other Income', type: 'REVENUE', subType: 'Other Income' },
    
    // COST OF GOODS SOLD - 5000 series
    { code: '5000', name: 'Cost of Goods Sold', type: 'EXPENSE', subType: 'COGS' },
    { code: '5010', name: 'Direct Materials', type: 'EXPENSE', subType: 'COGS' },
    { code: '5020', name: 'Direct Labor', type: 'EXPENSE', subType: 'COGS' },
    { code: '5030', name: 'Manufacturing Overhead', type: 'EXPENSE', subType: 'COGS' },
    
    // OPERATING EXPENSES - 6000 series
    { code: '6000', name: 'Salaries and Wages', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6010', name: 'Bonuses', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6020', name: 'SSS Contributions', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6030', name: 'PhilHealth Contributions', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6040', name: 'PAG-IBIG Contributions', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6050', name: 'Employees Benefits', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6100', name: 'Rent Expense', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6110', name: 'Light and Water', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6120', name: 'Telephone and Internet', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6130', name: 'Transportation and Travel', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6140', name: 'Representation and Entertainment', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6200', name: 'Depreciation Expense', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6210', name: 'Amortization Expense', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6300', name: 'Insurance Expense', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6310', name: 'Repairs and Maintenance', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6320', name: 'Office Supplies', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6330', name: 'Professional Fees', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6340', name: 'Bank Charges', type: 'EXPENSE', subType: 'Operating Expense' },
    { code: '6350', name: 'Forex Loss', type: 'EXPENSE', subType: 'Other Expense' },
    { code: '6360', name: 'Interest Expense', type: 'EXPENSE', subType: 'Other Expense' },
    { code: '6370', name: 'Tax Expense', type: 'EXPENSE', subType: 'Other Expense' },
    { code: '6400', name: 'Bad Debts Expense', type: 'EXPENSE', subType: 'Other Expense' },
    { code: '6410', name: 'Miscellaneous Expense', type: 'EXPENSE', subType: 'Other Expense' },
  ];

  for (const acc of accounts) {
    await prisma.account.upsert({
      where: {
        companyId_code: {
          companyId: company.id,
          code: acc.code
        }
      },
      update: {},
      create: {
        ...acc,
        companyId: company.id
      }
    });
  }

  console.log(`Seeded ${accounts.length} accounts.`);

  // 4. Create demo Projects (P1, P2, P3 - Job Costing)
  const projects = [
    { code: 'P1', name: 'HEATSINK' },
    { code: 'P2', name: 'BUSS BAR' },
    { code: 'P3', name: 'PROJECT_3' },
  ];

  for (const proj of projects) {
    await prisma.project.upsert({
      where: { id: `project-${proj.code}` },
      update: {},
      create: {
        id: `project-${proj.code}`,
        companyId: company.id,
        code: proj.code,
        name: proj.name,
      }
    });
  }

  console.log(`Seeded ${projects.length} projects.`);

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
