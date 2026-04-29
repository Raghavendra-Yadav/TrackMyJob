import { prisma } from "./prisma";

// All applications for a user, newest first — basic JOIN across Application + Company
export async function getUserApplications(userId: string) {
  return prisma.application.findMany({
    where: { userId },
    include: { company: true },
    orderBy: { appliedAt: "desc" },
  });
}

// Count of applications grouped by status — aggregation query
export async function getApplicationStats(userId: string) {
  return prisma.application.groupBy({
    by: ["status"],
    where: { userId },
    _count: { status: true },
  });
}

// Applications per company with offer rate — analytical raw SQL
export async function getCompanyBreakdown() {
  return prisma.$queryRaw<
    { name: string; total_applications: bigint; offers: bigint; offer_rate_pct: number }[]
  >`
    SELECT
      c.name,
      COUNT(a.id)                                         AS total_applications,
      COUNT(CASE WHEN a.status = 'OFFER' THEN 1 END)     AS offers,
      ROUND(
        COUNT(CASE WHEN a.status = 'OFFER' THEN 1 END)
        * 100.0 / COUNT(a.id), 2
      )                                                   AS offer_rate_pct
    FROM "Company" c
    JOIN "Application" a ON a."companyId" = c.id
    GROUP BY c.name
    ORDER BY total_applications DESC;
  `;
}
