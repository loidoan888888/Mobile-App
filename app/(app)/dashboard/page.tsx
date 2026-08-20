import { createClient } from "@/lib/supabase/server";
import { StatCard, Card, EmptyState } from "@/components/ui";
import { formatVND } from "@/lib/roles";

export default async function DashboardPage() {
  const supabase = createClient();
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();

  const [{ data: salesToday }, { data: salesMonth }, { count: ordersToday }, { data: lowStockPending }] =
    await Promise.all([
      supabase.from("sales").select("net_sales, profit").eq("status", "COMPLETED").gte("completed_at", startOfToday),
      supabase.from("sales").select("net_sales, profit").eq("status", "COMPLETED").gte("completed_at", startOfMonth),
      supabase.from("sales").select("id", { count: "exact", head: true }).eq("status", "COMPLETED").gte("completed_at", startOfToday),
      supabase.from("purchase_receipts").select("id, code, status").in("status", ["DRAFT", "SUBMITTED"]).limit(5),
    ]);

  const revenueToday = (salesToday ?? []).reduce((s, r) => s + Number(r.net_sales), 0);
  const revenueMonth = (salesMonth ?? []).reduce((s, r) => s + Number(r.net_sales), 0);
  const profitMonth = (salesMonth ?? []).reduce((s, r) => s + Number(r.profit), 0);

  const { data: stockValueRows } = await supabase
    .from("product_imeis")
    .select("actual_cost_price")
    .eq("status", "IN_STOCK");
  const stockValue = (stockValueRows ?? []).reduce((s, r) => s + Number(r.actual_cost_price), 0);
  const stockCount = (stockValueRows ?? []).length;

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Doanh thu hôm nay" value={formatVND(revenueToday)} />
        <StatCard label="Doanh thu tháng" value={formatVND(revenueMonth)} />
        <StatCard label="Lợi nhuận tháng" value={formatVND(profitMonth)} />
        <StatCard label="Đơn bán hôm nay" value={String(ordersToday ?? 0)} />
        <StatCard label="Giá trị tồn kho" value={formatVND(stockValue)} />
        <StatCard label="Số máy tồn (IMEI)" value={String(stockCount)} />
      </div>
      <Card>
        <p className="text-sm font-medium mb-2">Phiếu cần xử lý</p>
        {lowStockPending && lowStockPending.length > 0 ? (
          <ul className="text-sm space-y-1">
            {lowStockPending.map((r) => (
              <li key={r.id}>Phiếu nhập {r.code} — {r.status}</li>
            ))}
          </ul>
        ) : (
          <EmptyState text="Không có phiếu chờ xử lý" />
        )}
      </Card>
    </div>
  );
}
