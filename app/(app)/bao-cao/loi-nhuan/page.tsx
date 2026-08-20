import { createClient } from "@/lib/supabase/server";
import { formatVND } from "@/lib/roles";
import { EmptyState } from "@/components/ui";

export default async function ProfitReportPage() {
  const supabase = createClient();
  const { data: items } = await supabase
    .from("sale_items")
    .select("quantity, unit_price, discount, unit_cost, line_total, products(code, name), sales(code, sale_date, status)")
    .limit(500);

  const rows = (items ?? []).filter((r: any) => r.sales?.status === "COMPLETED");
  const totalRevenue = rows.reduce((s: number, r: any) => s + r.unit_price * r.quantity, 0);
  const totalDiscount = rows.reduce((s: number, r: any) => s + Number(r.discount), 0);
  const totalCost = rows.reduce((s: number, r: any) => s + Number(r.unit_cost) * r.quantity, 0);
  const totalProfit = rows.reduce((s: number, r: any) => s + (r.line_total - Number(r.unit_cost) * r.quantity), 0);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Báo cáo lợi nhuận</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div className="bg-white border rounded-lg p-4">Doanh thu: <b>{formatVND(totalRevenue)}</b></div>
        <div className="bg-white border rounded-lg p-4">Giảm giá: <b>{formatVND(totalDiscount)}</b></div>
        <div className="bg-white border rounded-lg p-4">Giá vốn: <b>{formatVND(totalCost)}</b></div>
        <div className="bg-white border rounded-lg p-4">Lợi nhuận: <b>{formatVND(totalProfit)}</b></div>
      </div>
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr><th className="text-left px-3 py-2">Hóa đơn</th><th className="text-left px-3 py-2">Sản phẩm</th>
              <th className="text-right px-3 py-2">SL</th><th className="text-right px-3 py-2">Doanh thu thuần</th>
              <th className="text-right px-3 py-2">Giá vốn</th><th className="text-right px-3 py-2">Lợi nhuận</th>
              <th className="text-right px-3 py-2">Margin %</th></tr>
          </thead>
          <tbody>
            {rows.map((r: any, i: number) => {
              const cost = Number(r.unit_cost) * r.quantity;
              const profit = r.line_total - cost;
              const margin = r.line_total > 0 ? (profit / r.line_total) * 100 : 0;
              return (
                <tr key={i} className="border-t">
                  <td className="px-3 py-2">{r.sales?.code}</td>
                  <td className="px-3 py-2">{r.products?.code} — {r.products?.name}</td>
                  <td className="px-3 py-2 text-right">{r.quantity}</td>
                  <td className="px-3 py-2 text-right">{formatVND(r.line_total)}</td>
                  <td className="px-3 py-2 text-right">{formatVND(cost)}</td>
                  <td className="px-3 py-2 text-right">{formatVND(profit)}</td>
                  <td className="px-3 py-2 text-right">{margin.toFixed(1)}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <EmptyState text="Chưa có dữ liệu" />}
      </div>
    </div>
  );
}
