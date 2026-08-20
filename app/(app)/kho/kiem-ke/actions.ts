"use server";
import { revalidatePath } from "next/cache";
import { createClient, getCurrentProfile } from "@/lib/supabase/server";

export async function createStockCount(input: { warehouse_id: string; note: string;
  items: { product_id: string; imei_id?: string; system_qty: number; actual_qty: number; unit_cost: number; reason?: string }[] }) {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("Chưa đăng nhập");
  const code = `KK${Date.now()}`;
  const { data: count, error } = await supabase
    .from("stock_counts")
    .insert({ code, warehouse_id: input.warehouse_id, counted_by: profile.id, note: input.note, status: "DRAFT" })
    .select().single();
  if (error) throw new Error(error.message);

  const rows = input.items.map((it) => ({
    count_id: count.id, product_id: it.product_id, imei_id: it.imei_id || null,
    system_qty: it.system_qty, actual_qty: it.actual_qty, unit_cost: it.unit_cost, reason: it.reason || "",
  }));
  const { error: itemsError } = await supabase.from("stock_count_items").insert(rows);
  if (itemsError) throw new Error(itemsError.message);
  revalidatePath("/kho/kiem-ke");
  return count.id;
}

export async function confirmStockCount(countId: string) {
  const supabase = createClient();
  const { error } = await supabase.rpc("confirm_stock_count", { p_count_id: countId });
  if (error) throw new Error(error.message);
  revalidatePath("/kho/kiem-ke");
}
