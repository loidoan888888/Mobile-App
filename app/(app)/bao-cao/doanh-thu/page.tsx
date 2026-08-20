import { createClient } from "@/lib/supabase/server";
import { formatVND } from "@/lib/roles";
import { EmptyState } from "@/components/ui";

export default async function RevenueReportPage() {
  const supabase = createClient();
  const { data: sales } = await supabase
    .from("sales")
    .select("code, sale_date, subtotal, discount, net_sales, profiles(full_name), customers(name)")
    .eq("status", "COMPLETED")
    .order("sale_date", { ascending: false })
    .limit(200);

  const orderCount = (sales ?? []).length;
  const revenue = (sales ?? []).reduce((s, r) => s + Number(r.net_sales), 0);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Báo cáo doanh thu</h1>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="bg-white border rounded-lg p-4">Số đơn: <b>{orderCount}</b></div>
        <div className="bg-white border rounded-lg p-4">Doanh thu thuần: <b>{formatVND(revenue)}</b></div>
      </div>
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr><th className="text-left px-3 py-2">Ngày</th><th className="text-left px-3 py-2">Mã HĐ</th>
              <th className="text-left px-3 py-2">Khách hàng</th><th className="text-left px-3 py-2">Nhân viên</th>
              <th className="text-right px-3 py-2">Doanh thu</th><th className="text-right px-3 py-2">Giảm giá</th>
              <th className="text-right px-3 py-2">Doanh thu thuần</th></tr>
          </thead>
          <tbody>
            {(sales ?? []).map((s: any, i: number) => (
              <tr key={i} className="border-t">
                <td className="px-3 py-2">{new Date(s.sale_date).toLocaleDateString("vi-VN")}</td>
                <td className="px-3 py-2">{s.code}</td>
                <td className="px-3 py-2">{s.customers?.name || "Khách lẻ"}</td>
                <td className="px-3 py-2">{s.profiles?.full_name}</td>
                <td className="px-3 py-2 text-right">{formatVND(s.subtotal)}</td>
                <td className="px-3 py-2 text-right">{formatVND(s.discount)}</td>
                <td className="px-3 py-2 text-right">{formatVND(s.net_sales)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(sales ?? []).length === 0 && <EmptyState text="Chưa có dữ liệu" />}
      </div>
    </div>
  );
}
