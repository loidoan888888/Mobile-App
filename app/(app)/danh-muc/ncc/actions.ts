"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createSupplier(formData: FormData) {
  const supabase = createClient();
  const payload = {
    code: String(formData.get("code")),
    name: String(formData.get("name")),
    contact_person: String(formData.get("contact_person") || ""),
    phone: String(formData.get("phone") || ""),
    email: String(formData.get("email") || ""),
    address: String(formData.get("address") || ""),
    tax_code: String(formData.get("tax_code") || ""),
  };
  const { error } = await supabase.from("suppliers").insert(payload);
  if (error) throw new Error(error.message);
  revalidatePath("/danh-muc/ncc");
}
