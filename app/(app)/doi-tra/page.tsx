import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { can, type Role } from "@/lib/roles";
import { Badge, Button, EmptyState } from "@/components/ui";
import { confirmReturnAction } from "./actions";

export default async function ReturnsPage() {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  const canConfirm = profile ? can.confirmReturn(profile.role as Role) : false;
  const { data: returns } = await supabase.from("returns").select("*, sales(code), customers(name)").order("created_at", { ascending: false });

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Đổi trả / Bảo hành</h1>
      <p className="text-sm text-gray-500">
        Tìm hóa đơn tại trang Báo cáo doanh thu để lấy mã đơn, sau đó tạo phiếu đổi trả qua API/hoặc mở rộng form tại đây.
        Khi xác nhận, IMEI chuyển từ SOLD → RETURNED → IN_STOCK/WARRANTY tự động, không tự bán lại khi chưa xác nhận.
      </p>
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr><th className="text-left px-3 py-2">Mã phiếu</th><th className="text-left px-3 py-2">Hóa đơn gốc</th>
              <th className="text-left px-3 py-2">Khách hàng</th><th className="text-left px-3 py-2">Lý do</th>
              <th className="text-left px-3 py-2">Trạng thái</th><th></th></tr>
          </thead>
          <tbody>
            {(returns ?? []).map((r: any) => (
              <tr key={r.id} className="border-t">
                <td className="px-3 py-2">{r.code}</td>
                <td className="px-3 py-2">{r.sales?.code}</td>
                <td className="px-3 py-2">{r.customers?.name}</td>
                <td className="px-3 py-2">{r.reason}</td>
                <td className="px-3 py-2"><Badge tone={r.status === "CONFIRMED" ? "green" : "gray"}>{r.status}</Badge></td>
                <td className="px-3 py-2">
                  {canConfirm && r.status !== "CONFIRMED" && (
                    <form action={async () => { "use server"; await confirmReturnAction(r.id); }}>
                      <Button type="submit">Xác nhận</Button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(returns ?? []).length === 0 && <EmptyState text="Chưa có phiếu đổi trả" />}
      </div>
    </div>
  );
}
