import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const users = [
  { name: "Alice Reviewer", role: "reviewer" },
  { name: "Bob Reviewer", role: "reviewer" },
  { name: "Carol Admin", role: "admin" },
];

type SeedCase = {
  customerName: string;
  country: string;
  documentType: string;
  riskScore: number;
  status: "pending" | "approved" | "rejected" | "escalated";
  decisionReason?: string;
};

const cases: SeedCase[] = [
  { customerName: "Liam O'Brien", country: "Ireland", documentType: "Passport", riskScore: 12, status: "pending" },
  { customerName: "Sofia Rossi", country: "Italy", documentType: "National ID", riskScore: 8, status: "pending" },
  { customerName: "Noah Schmidt", country: "Germany", documentType: "Driver's License", riskScore: 23, status: "pending" },
  { customerName: "Amara Okafor", country: "Nigeria", documentType: "Passport", riskScore: 71, status: "pending" },
  { customerName: "Wei Chen", country: "China", documentType: "Passport", riskScore: 45, status: "pending" },
  { customerName: "Isabella Santos", country: "Brazil", documentType: "National ID", riskScore: 34, status: "pending" },
  { customerName: "Dmitri Volkov", country: "Russia", documentType: "Passport", riskScore: 88, status: "pending" },
  { customerName: "Fatima Al-Sayed", country: "Egypt", documentType: "National ID", riskScore: 62, status: "pending" },
  { customerName: "James Miller", country: "United States", documentType: "Driver's License", riskScore: 19, status: "pending" },
  { customerName: "Emily Davies", country: "United Kingdom", documentType: "Passport", riskScore: 5, status: "pending" },
  { customerName: "Hiroshi Tanaka", country: "Japan", documentType: "Passport", riskScore: 27, status: "pending" },
  { customerName: "Ananya Sharma", country: "India", documentType: "Aadhaar", riskScore: 41, status: "pending" },
  { customerName: "Lucas Martin", country: "France", documentType: "National ID", riskScore: 15, status: "pending" },
  { customerName: "Olga Petrova", country: "Ukraine", documentType: "Passport", riskScore: 77, status: "pending" },
  { customerName: "Mohammed Hassan", country: "Pakistan", documentType: "National ID", riskScore: 83, status: "pending" },
  { customerName: "Grace Kim", country: "South Korea", documentType: "Driver's License", riskScore: 31, status: "pending" },
  { customerName: "Diego Fernandez", country: "Mexico", documentType: "Passport", riskScore: 54, status: "pending" },
  { customerName: "Nadia Ahmadi", country: "Afghanistan", documentType: "Passport", riskScore: 94, status: "pending" },

  { customerName: "Charlotte Wilson", country: "Australia", documentType: "Passport", riskScore: 11, status: "approved", decisionReason: "Low risk, documents verified." },
  { customerName: "Ethan Brown", country: "Canada", documentType: "Driver's License", riskScore: 22, status: "approved", decisionReason: "Standard profile, no adverse media." },

  { customerName: "Viktor Petrenko", country: "Belarus", documentType: "Passport", riskScore: 90, status: "rejected", decisionReason: "Sanctions list match; cannot onboard." },
  { customerName: "Layla Karimi", country: "Iran", documentType: "National ID", riskScore: 86, status: "rejected", decisionReason: "Document failed authenticity check." },

  { customerName: "Gabriel Silva", country: "Portugal", documentType: "National ID", riskScore: 68, status: "escalated", decisionReason: "PEP flag needs senior review." },
  { customerName: "Zara Malik", country: "United Arab Emirates", documentType: "Passport", riskScore: 79, status: "escalated", decisionReason: "High-value account, source of funds unclear." },
  { customerName: "Henry Thompson", country: "New Zealand", documentType: "Driver's License", riskScore: 58, status: "escalated", decisionReason: "Address mismatch requires escalation." },
];

async function main() {
  // Clean slate (safe for a prototype seed).
  await prisma.auditEvent.deleteMany();
  await prisma.case.deleteMany();
  await prisma.user.deleteMany();

  for (const u of users) {
    await prisma.user.create({ data: u });
  }

  const now = Date.now();
  for (let i = 0; i < cases.length; i++) {
    const c = cases[i];
    // Spread createdAt over the last ~12 days so "age" varies.
    const createdAt = new Date(now - i * 11 * 60 * 60 * 1000);
    await prisma.case.create({
      data: {
        customerName: c.customerName,
        country: c.country,
        documentType: c.documentType,
        riskScore: c.riskScore,
        status: c.status,
        decisionReason: c.decisionReason ?? null,
        createdAt,
      },
    });
  }

  console.log(
    `Seeded ${users.length} users and ${cases.length} KYC cases.`,
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
