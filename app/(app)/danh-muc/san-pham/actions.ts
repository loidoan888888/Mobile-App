"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function upsertProduct(formData: FormData) {
  const supabase = createClient();
  const id = String(formData.get("id") || "");
  const payload = {
    code: String(formData.get("code")),
    name: String(formData.get("name")),
    brand: String(formData.get("brand") || ""),
    model: String(formData.get("model") || ""),
    color: String(formData.get("color") || ""),
    storage_capacity: String(formData.get("storage_capacity") || ""),
    ram: String(formData.get("ram") || ""),
    unit: String(formData.get("unit") || "Cái"),
    default_cost_price: Number(formData.get("default_cost_price") || 0),
    selling_price: Number(formData.get("selling_price") || 0),
    status: String(formData.get("status") || "ACTIVE"),
    note: String(formData.get("note") || ""),
  };

  if (id) {
    const { data: old } = await supabase.from("products").select("*").eq("id", id).single();
    const { error } = await supabase.from("products").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
    await supabase.rpc("log_audit", {
      p_action: "PRODUCT_UPDATED", p_entity: "products", p_entity_id: id,
      p_old: old, p_new: payload,
    });
  } else {
    const { data: created, error } = await supabase.from("products").insert(payload).select().single();
    if (error) throw new Error(error.message);
    await supabase.rpc("log_audit", {
      p_action: "PRODUCT_CREATED", p_entity: "products", p_entity_id: created.id,
      p_old: null, p_new: payload,
    });
  }
  revalidatePath("/danh-muc/san-pham");
}
