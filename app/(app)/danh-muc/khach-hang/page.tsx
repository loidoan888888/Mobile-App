import { createClient } from "@/lib/supabase/server";
import { Button, EmptyState, Input } from "@/components/ui";
import { createCustomer } from "./actions";

export default async function CustomersPage() {
  const supabase = createClient();
  const { data: customers } = await supabase.from("customers").select("*").order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold">Khách hàng</h1>
      <form action={createCustomer} className="bg-white border rounded-lg p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        <Input name="code" placeholder="Mã KH *" required />
        <Input name="name" placeholder="Tên KH *" required />
        <Input name="phone" placeholder="Điện thoại" />
        <Input name="email" placeholder="Email" />
        <Input name="address" placeholder="Địa chỉ" />
        <Input name="note" placeholder="Ghi chú" />
        <div><Button type="submit">Thêm khách hàng</Button></div>
      </form>
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-3 py-2">Mã</th><th className="text-left px-3 py-2">Tên</th>
              <th className="text-left px-3 py-2">Điện thoại</th><th className="text-left px-3 py-2">Địa chỉ</th>
            </tr>
          </thead>
          <tbody>
            {(customers ?? []).map((c) => (
              <tr key={c.id} className="border-t">
                <td className="px-3 py-2">{c.code}</td><td className="px-3 py-2">{c.name}</td>
                <td className="px-3 py-2">{c.phone}</td><td className="px-3 py-2">{c.address}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(customers ?? []).length === 0 && <EmptyState text="Chưa có khách hàng" />}
      </div>
    </div>
  );
}
