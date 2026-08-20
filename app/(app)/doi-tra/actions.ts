"use server";
import { revalidatePath } from "next/cache";
import { createClient, getCurrentProfile } from "@/lib/supabase/server";

export async function createReturn(input: { sale_id: string; customer_id: string | null; reason: string;
  items: { product_id: string; imei_id?: string; quantity: number; unit_price: number; target_status: "IN_STOCK" | "WARRANTY" }[] }) {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("Chưa đăng nhập");
  const code = `DT${Date.now()}`;
  const { data: ret, error } = await supabase
    .from("returns")
    .insert({ code, sale_id: input.sale_id, customer_id: input.customer_id, reason: input.reason, created_by: profile.id, status: "DRAFT" })
    .select().single();
  if (error) throw new Error(error.message);

  const rows = input.items.map((it) => ({ return_id: ret.id, ...it }));
  const { error: itemsError } = await supabase.from("return_items").insert(rows);
  if (itemsError) throw new Error(itemsError.message);
  revalidatePath("/doi-tra");
  return ret.id as string;
}

export async function confirmReturnAction(returnId: string) {
  const supabase = createClient();
  const { error } = await supabase.rpc("confirm_return", { p_return_id: returnId });
  if (error) throw new Error(error.message);
  revalidatePath("/doi-tra");
}
