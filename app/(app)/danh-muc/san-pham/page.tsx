import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { can, formatVND, type Role } from "@/lib/roles";
import { Badge, Button, EmptyState, Input, Select } from "@/components/ui";
import { upsertProduct } from "./actions";

export default async function ProductsPage() {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  const editable = profile ? can.manageProducts(profile.role as Role) : false;

  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*, product_categories(name)").order("created_at", { ascending: false }),
    supabase.from("product_categories").select("id, name").eq("status", "ACTIVE"),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold">Sản phẩm</h1>

      {editable && (
        <form action={upsertProduct} className="bg-white border rounded-lg p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          <input type="hidden" name="id" value="" />
          <Input name="code" placeholder="Mã sản phẩm *" required />
          <Input name="name" placeholder="Tên sản phẩm *" required />
          <Input name="brand" placeholder="Thương hiệu" />
          <Input name="model" placeholder="Model" />
          <Input name="color" placeholder="Màu" />
          <Input name="storage_capacity" placeholder="Dung lượng" />
          <Input name="ram" placeholder="RAM" />
          <Input name="unit" placeholder="Đơn vị" defaultValue="Cái" />
          <Input name="default_cost_price" type="number" placeholder="Giá nhập mặc định" />
          <Input name="selling_price" type="number" placeholder="Giá bán" />
          <Select name="status" defaultValue="ACTIVE">
            <option value="ACTIVE">Đang bán</option>
            <option value="INACTIVE">Ngừng bán</option>
          </Select>
          <Input name="note" placeholder="Ghi chú" />
          <div className="col-span-2 md:col-span-4">
            <Button type="submit">Thêm sản phẩm</Button>
          </div>
        </form>
      )}

      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-3 py-2">Mã</th>
              <th className="text-left px-3 py-2">Tên</th>
              <th className="text-left px-3 py-2">Thương hiệu</th>
              <th className="text-right px-3 py-2">Giá nhập</th>
              <th className="text-right px-3 py-2">Giá bán</th>
              <th className="text-left px-3 py-2">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {(products ?? []).map((p) => (
              <tr key={p.id} className="border-t">
                <td className="px-3 py-2">{p.code}</td>
                <td className="px-3 py-2">{p.name}</td>
                <td className="px-3 py-2">{p.brand}</td>
                <td className="px-3 py-2 text-right">{formatVND(p.default_cost_price)}</td>
                <td className="px-3 py-2 text-right">{formatVND(p.selling_price)}</td>
                <td className="px-3 py-2">
                  <Badge tone={p.status === "ACTIVE" ? "green" : "gray"}>{p.status === "ACTIVE" ? "Đang bán" : "Ngừng bán"}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(products ?? []).length === 0 && <EmptyState text="Chưa có sản phẩm" />}
      </div>
    </div>
  );
}
