"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createCustomer(formData: FormData) {
  const supabase = createClient();
  const payload = {
    code: String(formData.get("code")),
    name: String(formData.get("name")),
    phone: String(formData.get("phone") || ""),
    address: String(formData.get("address") || ""),
    email: String(formData.get("email") || ""),
    note: String(formData.get("note") || ""),
  };
  const { error } = await supabase.from("customers").insert(payload);
  if (error) throw new Error(error.message);
  revalidatePath("/danh-muc/khach-hang");
}
