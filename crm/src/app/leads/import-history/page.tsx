import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { CheckCircle2, CircleDashed } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge, Card, PageHeader } from "@/components/ui";
import HistoryImportForm from "@/components/HistoryImportForm";

export const dynamic = "force-dynamic";

export default async function LeadHistoryImportPage() {
  const batches = await prisma.leadReportBatch.findMany({
    where: { source: "ONE_TIME_IMPORT" },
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
        title="Import Lead History"
        description="One-time backfill from the historical lead-report CSV — each row carries its own period, so monthly and weekly rows can be mixed in the same file. Zero-lead rows are skipped automatically, and you'll be asked to match any company names that don't line up with an existing account."
      />
      <Card className="max-w-2xl p-6">
        <HistoryImportForm />
      </Card>

      {batches.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Recent Imports
          </h2>
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Span</th>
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
