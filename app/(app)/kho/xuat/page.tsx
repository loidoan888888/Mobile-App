import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { can, type Role } from "@/lib/roles";
import { Badge, EmptyState } from "@/components/ui";
import Link from "next/link";
import IssueForm from "./issue-form";

const STATUS_TONE: Record<string, "gray" | "green" | "yellow"> = {
  DRAFT: "gray", SUBMITTED: "yellow", APPROVED: "yellow", COMPLETED: "green", CANCELLED: "gray",
};

export default async function IssuesPage() {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  const canCreate = profile ? can.createReceiptOrIssue(profile.role as Role) : false;

  const [{ data: issues }, { data: warehouses }, { data: products }] = await Promise.all([
    supabase.from("stock_issues").select("*").order("created_at", { ascending: false }).limit(50),
    supabase.from("warehouses").select("id, name"),
    supabase.from("products").select("id, code, name").eq("status", "ACTIVE"),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold">Xuất kho</h1>
      {canCreate && (
        <IssueForm
          warehouses={(warehouses ?? []).map((w) => ({ id: w.id, label: w.name }))}
          products={(products ?? []).map((p) => ({ id: p.id, label: `${p.code} — ${p.name}` }))}
        />
      )}
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr><th className="text-left px-3 py-2">Mã phiếu</th><th className="text-left px-3 py-2">Ngày</th>
              <th className="text-left px-3 py-2">Lý do</th><th className="text-left px-3 py-2">Trạng thái</th></tr>
          </thead>
          <tbody>
            {(issues ?? []).map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-3 py-2"><Link className="text-brand hover:underline" href={`/kho/xuat/${r.id}`}>{r.code}</Link></td>
                <td className="px-3 py-2">{new Date(r.issue_date).toLocaleDateString("vi-VN")}</td>
                <td className="px-3 py-2">{r.reason}</td>
                <td className="px-3 py-2"><Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        {(issues ?? []).length === 0 && <EmptyState text="Chưa có phiếu xuất" />}
      </div>
    </div>
  );
}
