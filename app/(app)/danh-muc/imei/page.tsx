import { createClient } from "@/lib/supabase/server";
import { Badge, EmptyState } from "@/components/ui";
import { formatVND } from "@/lib/roles";

const STATUS_TONE: Record<string, "gray" | "green" | "red" | "yellow" | "blue"> = {
  IN_STOCK: "green", RESERVED: "yellow", SOLD: "blue", RETURNED: "yellow", WARRANTY: "yellow", DAMAGED: "red",
};
const STATUS_LABEL: Record<string, string> = {
  IN_STOCK: "Còn hàng", RESERVED: "Đã giữ", SOLD: "Đã bán", RETURNED: "Đã trả", WARRANTY: "Bảo hành", DAMAGED: "Hỏng",
};

export default async function ImeiPage({ searchParams }: { searchParams: { q?: string } }) {
  const supabase = createClient();
  let query = supabase
    .from("product_imeis")
    .select("id, imei1, imei2, serial_no, status, actual_cost_price, selling_price, products(code, name)")
    .order("created_at", { ascending: false })
    .limit(200);

  if (searchParams?.q) {
    query = query.or(`imei1.ilike.%${searchParams.q}%,imei2.ilike.%${searchParams.q}%,serial_no.ilike.%${searchParams.q}%`);
  }
  const { data: imeis } = await query;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">IMEI / Serial</h1>
      <form className="max-w-sm">
        <input
          name="q"
          defaultValue={searchParams?.q}
          placeholder="Tìm theo IMEI / Serial..."
          className="border rounded px-3 py-2 text-sm w-full"
        />
      </form>
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-3 py-2">Sản phẩm</th>
              <th className="text-left px-3 py-2">IMEI 1</th>
              <th className="text-left px-3 py-2">IMEI 2</th>
              <th className="text-left px-3 py-2">Serial</th>
              <th className="text-right px-3 py-2">Giá nhập</th>
              <th className="text-right px-3 py-2">Giá bán</th>
              <th className="text-left px-3 py-2">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {(imeis ?? []).map((r: any) => (
              <tr key={r.id} className="border-t">
                <td className="px-3 py-2">{r.products?.code} — {r.products?.name}</td>
                <td className="px-3 py-2">{r.imei1}</td>
                <td className="px-3 py-2">{r.imei2}</td>
                <td className="px-3 py-2">{r.serial_no}</td>
                <td className="px-3 py-2 text-right">{formatVND(r.actual_cost_price)}</td>
                <td className="px-3 py-2 text-right">{formatVND(r.selling_price)}</td>
                <td className="px-3 py-2"><Badge tone={STATUS_TONE[r.status]}>{STATUS_LABEL[r.status]}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        {(imeis ?? []).length === 0 && <EmptyState text="Không có kết quả" />}
      </div>
    </div>
  );
}
