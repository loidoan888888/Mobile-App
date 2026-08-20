import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { can, formatVND, type Role } from "@/lib/roles";
import { Badge, Button, EmptyState } from "@/components/ui";
import { completeIssue } from "../actions";
import { notFound } from "next/navigation";

export default async function IssueDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  const canApprove = profile ? can.approveReceiptOrIssue(profile.role as Role) : false;

  const { data: issue } = await supabase.from("stock_issues").select("*, warehouses(name)").eq("id", params.id).single();
  if (!issue) notFound();
  const { data: items } = await supabase.from("stock_issue_items").select("*, products(code, name)").eq("issue_id", params.id);

  async function approve() {
    "use server";
    await completeIssue(params.id);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Phiếu xuất {issue.code}</h1>
          <p className="text-sm text-gray-500">{issue.warehouses?.name} · Lý do: {issue.reason}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={issue.status === "COMPLETED" ? "green" : "gray"}>{issue.status}</Badge>
          {canApprove && issue.status !== "COMPLETED" && issue.status !== "CANCELLED" && (
            <form action={approve}><Button type="submit">Duyệt & ghi kho</Button></form>
          )}
        </div>
      </div>
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr><th className="text-left px-3 py-2">Sản phẩm</th><th className="text-right px-3 py-2">SL</th>
              <th className="text-right px-3 py-2">Đơn giá</th><th className="text-right px-3 py-2">Thành tiền</th></tr>
          </thead>
          <tbody>
            {(items ?? []).map((it: any) => (
              <tr key={it.id} className="border-t">
                <td className="px-3 py-2">{it.products?.code} — {it.products?.name}</td>
                <td className="px-3 py-2 text-right">{it.quantity}</td>
                <td className="px-3 py-2 text-right">{formatVND(it.unit_cost)}</td>
                <td className="px-3 py-2 text-right">{formatVND(it.line_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(items ?? []).length === 0 && <EmptyState text="Phiếu chưa có dòng hàng" />}
      </div>
    </div>
  );
}
