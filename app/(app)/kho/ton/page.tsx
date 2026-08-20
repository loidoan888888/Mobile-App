import { createClient } from "@/lib/supabase/server";
import { formatVND } from "@/lib/roles";
import { EmptyState } from "@/components/ui";

export default async function StockReportPage() {
  const supabase = createClient();
  const [{ data: rows }, { data: products }, { data: warehouses }] = await Promise.all([
    supabase.rpc("get_stock_report"),
    supabase.from("products").select("id, code, name, default_cost_price"),
    supabase.from("warehouses").select("id, name"),
  ]);

  const productMap = new Map((products ?? []).map((p) => [p.id, p]));
  const warehouseMap = new Map((warehouses ?? []).map((w) => [w.id, w]));

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Báo cáo tồn kho</h1>
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-3 py-2">Mã hàng</th><th className="text-left px-3 py-2">Tên</th>
              <th className="text-left px-3 py-2">Kho</th>
              <th className="text-right px-3 py-2">Tồn đầu</th><th className="text-right px-3 py-2">Nhập</th>
              <th className="text-right px-3 py-2">Xuất</th><th className="text-right px-3 py-2">Bán</th>
              <th className="text-right px-3 py-2">Trả</th><th className="text-right px-3 py-2">Điều chỉnh</th>
              <th className="text-right px-3 py-2">Tồn cuối</th><th className="text-right px-3 py-2">Giá trị tồn</th>
            </tr>
          </thead>
          <tbody>
            {(rows ?? []).map((r: any, idx: number) => {
              const p = productMap.get(r.product_id);
              const w = warehouseMap.get(r.warehouse_id);
              const cost = p?.default_cost_price ?? 0;
              return (
                <tr key={idx} className="border-t">
                  <td className="px-3 py-2">{p?.code}</td>
                  <td className="px-3 py-2">{p?.name}</td>
                  <td className="px-3 py-2">{w?.name}</td>
                  <td className="px-3 py-2 text-right">{r.opening}</td>
                  <td className="px-3 py-2 text-right">{r.receipt}</td>
                  <td className="px-3 py-2 text-right">{r.issue}</td>
                  <td className="px-3 py-2 text-right">{r.sale}</td>
                  <td className="px-3 py-2 text-right">{Number(r.return_in) - Number(r.return_out)}</td>
                  <td className="px-3 py-2 text-right">{Number(r.adj_in) - Number(r.adj_out)}</td>
                  <td className="px-3 py-2 text-right font-medium">{r.closing}</td>
                  <td className="px-3 py-2 text-right">{formatVND(Number(r.closing) * cost)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {(rows ?? []).length === 0 && <EmptyState text="Chưa có dữ liệu tồn kho" />}
      </div>
      <p className="text-xs text-gray-400">Với sản phẩm quản lý theo IMEI, xem chi tiết từng máy tại Danh mục → IMEI/Serial.</p>
    </div>
  );
}
