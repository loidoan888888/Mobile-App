import { createClient } from "@/lib/supabase/server";
import { formatVND } from "@/lib/roles";
import { EmptyState } from "@/components/ui";

export default async function ReceiptReportPage() {
  const supabase = createClient();
  const { data: rows } = await supabase
    .from("purchase_receipt_items")
    .select("quantity, unit_cost, line_total, imei1, imei2, serial_no, products(code, name), purchase_receipts(code, receipt_date, status, suppliers(name), profiles(full_name))")
    .order("created_at", { ascending: false })
    .limit(200);

  const totalQty = (rows ?? []).reduce((s, r) => s + Number(r.quantity), 0);
  const totalValue = (rows ?? []).reduce((s, r) => s + Number(r.line_total), 0);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Báo cáo nhập</h1>
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr><th className="text-left px-3 py-2">Ngày</th><th className="text-left px-3 py-2">Mã phiếu</th>
              <th className="text-left px-3 py-2">NCC</th><th className="text-left px-3 py-2">Mã hàng</th>
              <th className="text-left px-3 py-2">IMEI</th><th className="text-right px-3 py-2">SL</th>
              <th className="text-right px-3 py-2">Đơn giá</th><th className="text-right px-3 py-2">Thành tiền</th>
              <th className="text-left px-3 py-2">Trạng thái</th></tr>
          </thead>
          <tbody>
            {(rows ?? []).map((r: any, i: number) => (
              <tr key={i} className="border-t">
                <td className="px-3 py-2">{r.purchase_receipts?.receipt_date && new Date(r.purchase_receipts.receipt_date).toLocaleDateString("vi-VN")}</td>
                <td className="px-3 py-2">{r.purchase_receipts?.code}</td>
                <td className="px-3 py-2">{r.purchase_receipts?.suppliers?.name}</td>
                <td className="px-3 py-2">{r.products?.code} — {r.products?.name}</td>
                <td className="px-3 py-2">{[r.imei1, r.imei2, r.serial_no].filter(Boolean).join(" / ")}</td>
                <td className="px-3 py-2 text-right">{r.quantity}</td>
                <td className="px-3 py-2 text-right">{formatVND(r.unit_cost)}</td>
                <td className="px-3 py-2 text-right">{formatVND(r.line_total)}</td>
                <td className="px-3 py-2">{r.purchase_receipts?.status}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t font-medium">
              <td className="px-3 py-2" colSpan={5}>Tổng cộng</td>
              <td className="px-3 py-2 text-right">{totalQty}</td>
              <td></td>
              <td className="px-3 py-2 text-right">{formatVND(totalValue)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
        {(rows ?? []).length === 0 && <EmptyState text="Chưa có dữ liệu" />}
      </div>
    </div>
  );
}
