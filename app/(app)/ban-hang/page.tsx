import { createClient } from "@/lib/supabase/server";
import PosForm from "./pos-form";

export default async function BanHangPage() {
  const supabase = createClient();
  const [{ data: products }, { data: customers }, { data: warehouses }] = await Promise.all([
    supabase.from("products").select("id, code, name, selling_price").eq("status", "ACTIVE"),
    supabase.from("customers").select("id, name, phone"),
    supabase.from("warehouses").select("id, name"),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Bán hàng</h1>
      <PosForm
        products={(products ?? []) as any}
        customers={(customers ?? []).map((c) => ({ id: c.id, label: `${c.name}${c.phone ? " — " + c.phone : ""}` }))}
        warehouses={(warehouses ?? []).map((w) => ({ id: w.id, label: w.name }))}
      />
    </div>
  );
}
