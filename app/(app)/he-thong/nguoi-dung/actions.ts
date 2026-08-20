"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateUserRole(userId: string, role: string) {
  const supabase = createClient();
  const { data: old } = await supabase.from("profiles").select("*").eq("id", userId).single();
  const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
  if (error) throw new Error(error.message);
  await supabase.rpc("log_audit", { p_action: "USER_UPDATED", p_entity: "profiles", p_entity_id: userId, p_old: old, p_new: { role } });
  revalidatePath("/he-thong/nguoi-dung");
}

export async function updateUserStatus(userId: string, status: string) {
  const supabase = createClient();
  const { data: old } = await supabase.from("profiles").select("*").eq("id", userId).single();
  const { error } = await supabase.from("profiles").update({ status }).eq("id", userId);
  if (error) throw new Error(error.message);
  await supabase.rpc("log_audit", { p_action: "USER_UPDATED", p_entity: "profiles", p_entity_id: userId, p_old: old, p_new: { status } });
  revalidatePath("/he-thong/nguoi-dung");
}
