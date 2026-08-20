import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { can, type Role } from "@/lib/roles";
import { Badge, Button, EmptyState } from "@/components/ui";
import { confirmStockCount } from "./actions";

export default async function StockCountPage() {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  const canConfirm = profile ? can.confirmStockCount(profile.role as Role) : false;
  const { data: counts } = await supabase.from("stock_counts").select("*, warehouses(name)").order("created_at", { ascending: false });

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Kiểm kê</h1>
      <p className="text-sm text-gray-500">
        Tạo phiếu kiểm kê và các dòng chênh lệch qua Supabase table editor hoặc mở rộng form tại đây; khi xác nhận,
        hệ thống tự sinh bút toán điều chỉnh (ADJUSTMENT_IN/OUT) vào sổ kho — không cho sửa tồn trực tiếp.
      </p>
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr><th className="text-left px-3 py-2">Mã phiếu</th><th className="text-left px-3 py-2">Kho</th>
              <th className="text-left px-3 py-2">Ngày</th><th className="text-left px-3 py-2">Trạng thái</th><th></th></tr>
          </thead>
          <tbody>
            {(counts ?? []).map((c) => (
              <tr key={c.id} className="border-t">
                <td className="px-3 py-2">{c.code}</td>
                <td className="px-3 py-2">{c.warehouses?.name}</td>
                <td className="px-3 py-2">{new Date(c.count_date).toLocaleDateString("vi-VN")}</td>
                <td className="px-3 py-2"><Badge tone={c.status === "CONFIRMED" ? "green" : "gray"}>{c.status}</Badge></td>
                <td className="px-3 py-2">
                  {canConfirm && c.status !== "CONFIRMED" && (
                    <form action={async () => { "use server"; await confirmStockCount(c.id); }}>
                      <Button type="submit">Xác nhận</Button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(counts ?? []).length === 0 && <EmptyState text="Chưa có phiếu kiểm kê" />}
      </div>
    </div>
  );
}
