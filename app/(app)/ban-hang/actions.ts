"use server";
import { revalidatePath } from "next/cache";
import { createClient, getCurrentProfile } from "@/lib/supabase/server";

export type CartItem = { product_id: string; imei_id?: string; quantity: number; unit_price: number; discount: number };

export async function checkoutSale(input: {
  customer_id: string | null; warehouse_id: string; amount_paid: number;
  payment_method: "CASH" | "TRANSFER" | "OTHER"; note: string; items: CartItem[];
}) {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("Chưa đăng nhập");
  if (input.items.length === 0) throw new Error("Chưa có sản phẩm trong giỏ hàng");

  const code = `HD${Date.now()}`;
  const { data: sale, error } = await supabase
    .from("sales")
    .insert({
      code, customer_id: input.customer_id || null, warehouse_id: input.warehouse_id,
      created_by: profile.id, amount_paid: input.amount_paid, payment_method: input.payment_method,
      note: input.note, status: "DRAFT",
    })
    .select().single();
  if (error) throw new Error(error.message);

  const rows = input.items.map((it) => ({
    sale_id: sale.id, product_id: it.product_id, imei_id: it.imei_id || null,
    quantity: it.quantity, unit_price: it.unit_price, discount: it.discount,
    line_total: it.quantity * it.unit_price - it.discount,
  }));
  const { error: itemsError } = await supabase.from("sale_items").insert(rows);
  if (itemsError) throw new Error(itemsError.message);

  const { error: completeError } = await supabase.rpc("complete_sale", { p_sale_id: sale.id });
  if (completeError) throw new Error(completeError.message);

  revalidatePath("/ban-hang");
  revalidatePath("/dashboard");
  return sale.id as string;
}

export async function searchImeiOrProduct(term: string) {
  const supabase = createClient();
  const { data } = await supabase
    .from("product_imeis")
    .select("id, imei1, imei2, serial_no, selling_price, actual_cost_price, product_id, products(code, name, selling_price)")
    .eq("status", "IN_STOCK")
    .or(`imei1.ilike.%${term}%,imei2.ilike.%${term}%,serial_no.ilike.%${term}%`)
    .limit(10);
  return data ?? [];
}
