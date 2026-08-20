import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { can, type Role } from "@/lib/roles";
import { Button, EmptyState, Input } from "@/components/ui";
import { createSupplier } from "./actions";

export default async function SuppliersPage() {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  const editable = profile ? can.manageSuppliers(profile.role as Role) : false;
  const { data: suppliers } = await supabase.from("suppliers").select("*").order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold">Nhà cung cấp</h1>
      {editable && (
        <form action={createSupplier} className="bg-white border rounded-lg p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          <Input name="code" placeholder="Mã NCC *" required />
          <Input name="name" placeholder="Tên NCC *" required />
          <Input name="contact_person" placeholder="Người liên hệ" />
          <Input name="phone" placeholder="Điện thoại" />
          <Input name="email" placeholder="Email" />
          <Input name="address" placeholder="Địa chỉ" />
          <Input name="tax_code" placeholder="MST" />
          <div><Button type="submit">Thêm NCC</Button></div>
        </form>
      )}
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-3 py-2">Mã</th><th className="text-left px-3 py-2">Tên</th>
              <th className="text-left px-3 py-2">Liên hệ</th><th className="text-left px-3 py-2">Điện thoại</th>
              <th className="text-left px-3 py-2">MST</th>
            </tr>
          </thead>
          <tbody>
            {(suppliers ?? []).map((s) => (
              <tr key={s.id} className="border-t">
                <td className="px-3 py-2">{s.code}</td><td className="px-3 py-2">{s.name}</td>
                <td className="px-3 py-2">{s.contact_person}</td><td className="px-3 py-2">{s.phone}</td>
                <td className="px-3 py-2">{s.tax_code}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(suppliers ?? []).length === 0 && <EmptyState text="Chưa có nhà cung cấp" />}
      </div>
    </div>
  );
}
