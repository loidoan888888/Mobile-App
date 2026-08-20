import { createClient } from "@/lib/supabase/server";
import { formatVND } from "@/lib/roles";
import { EmptyState } from "@/components/ui";

export default async function IssueReportPage() {
  const supabase = createClient();
  const { data: rows } = await supabase
    .from("stock_issue_items")
    .select("quantity, unit_cost, line_total, products(code, name), stock_issues(code, issue_date, reason, profiles(full_name))")
    .order("id", { ascending: false })
    .limit(200);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Báo cáo xuất</h1>
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr><th className="text-left px-3 py-2">Ngày</th><th className="text-left px-3 py-2">Mã phiếu</th>
              <th className="text-left px-3 py-2">Mã hàng</th><th className="text-right px-3 py-2">SL</th>
              <th className="text-right px-3 py-2">Đơn giá</th><th className="text-right px-3 py-2">Thành tiền</th>
              <th className="text-left px-3 py-2">Lý do</th></tr>
          </thead>
          <tbody>
            {(rows ?? []).map((r: any, i: number) => (
              <tr key={i} className="border-t">
                <td className="px-3 py-2">{r.stock_issues?.issue_date && new Date(r.stock_issues.issue_date).toLocaleDateString("vi-VN")}</td>
                <td className="px-3 py-2">{r.stock_issues?.code}</td>
                <td className="px-3 py-2">{r.products?.code} — {r.products?.name}</td>
                <td className="px-3 py-2 text-right">{r.quantity}</td>
                <td className="px-3 py-2 text-right">{formatVND(r.unit_cost)}</td>
                <td className="px-3 py-2 text-right">{formatVND(r.line_total)}</td>
                <td className="px-3 py-2">{r.stock_issues?.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(rows ?? []).length === 0 && <EmptyState text="Chưa có dữ liệu" />}
      </div>
    </div>
  );
}
