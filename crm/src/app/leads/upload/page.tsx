import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { CheckCircle2, CircleDashed } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge, Card, PageHeader } from "@/components/ui";
import LeadUploadForm from "@/components/LeadUploadForm";
import { lastFridayThursdayRange } from "@/lib/leadPeriod";

export const dynamic = "force-dynamic";

export default async function LeadUploadPage() {
  const { periodStart, periodEnd } = lastFridayThursdayRange();

  const batches = await prisma.leadReportBatch.findMany({
    where: { source: "WEEKLY_UPLOAD" },
    orderBy: { uploadedAt: "desc" },
    take: 15,
    select: {
      id: true,
      fileName: true,
      periodStart: true,
      periodEnd: true,
      uploadedAt: true,
      committedAt: true,
      rows: { select: { status: true } },
    },
  });

  return (
    <div>
      <PageHeader
        title="Upload Weekly Leads"
        description="Upload the Energuy Company List export for the week. Zero-lead rows are skipped automatically, and you'll be asked to match any company names that don't line up with an existing account."
      />
      <Card className="max-w-2xl p-6">
        <LeadUploadForm
          defaultPeriodStart={format(periodStart, "yyyy-MM-dd")}
          defaultPeriodEnd={format(periodEnd, "yyyy-MM-dd")}
        />
      </Card>
      <p className="mt-4 text-xs text-zinc-400">
        Backfilling older history instead?{" "}
        <Link href="/leads/import-history" className="text-indigo-600 hover:underline dark:text-indigo-400">
          Import Lead History
        </Link>
        .
      </p>

      {batches.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Recent Uploads
          </h2>
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Period</th>
                  <th className="px-4 py-3 font-medium">File</th>
                  <th className="px-4 py-3 font-medium">Uploaded</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {batches.map((batch) => {
                  const unmatched = batch.rows.filter((r) => r.status === "UNMATCHED").length;
                  return (
                    <tr key={batch.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                      <td className="px-4 py-3">
                        {format(batch.periodStart, "PP")} – {format(batch.periodEnd, "PP")}
                      </td>
                      <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">{batch.fileName}</td>
                      <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">
                        {formatDistanceToNow(batch.uploadedAt, { addSuffix: true })}
                      </td>
                      <td className="px-4 py-3">
                        {batch.committedAt ? (
                          <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                            <CheckCircle2 size={12} /> Committed
                          </Badge>
                        ) : unmatched > 0 ? (
                          <Link href={`/leads/upload/${batch.id}`} className="inline-block">
                            <Badge className="bg-red-100 text-red-700 hover:underline dark:bg-red-950 dark:text-red-300">
                              <CircleDashed size={12} /> {unmatched} need{unmatched === 1 ? "s" : ""} matching
                            </Badge>
                          </Link>
                        ) : (
                          <Link href={`/leads/upload/${batch.id}`} className="inline-block">
                            <Badge className="bg-amber-100 text-amber-700 hover:underline dark:bg-amber-950 dark:text-amber-300">
                              <CircleDashed size={12} /> Ready to commit
                            </Badge>
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
}
