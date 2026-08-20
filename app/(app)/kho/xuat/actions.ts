"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getCurrentProfile } from "@/lib/supabase/server";

export type IssueItemInput = { product_id: string; imei_id?: string; quantity: number; unit_cost: number };

export async function createIssue(input: { warehouse_id: string; reason: string; note: string; items: IssueItemInput[] }) {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("Chưa đăng nhập");
  if (input.items.length === 0) throw new Error("Phiếu xuất cần ít nhất 1 dòng hàng");

  const code = `PX${Date.now()}`;
  const { data: issue, error } = await supabase
    .from("stock_issues")
    .insert({ code, warehouse_id: input.warehouse_id, reason: input.reason, note: input.note, created_by: profile.id, status: "DRAFT" })
    .select().single();
  if (error) throw new Error(error.message);

  const rows = input.items.map((it) => ({
    issue_id: issue.id, product_id: it.product_id, imei_id: it.imei_id || null,
    quantity: it.quantity, unit_cost: it.unit_cost, line_total: it.quantity * it.unit_cost,
  }));
  const { error: itemsError } = await supabase.from("stock_issue_items").insert(rows);
  if (itemsError) throw new Error(itemsError.message);

  revalidatePath("/kho/xuat");
  redirect(`/kho/xuat/${issue.id}`);
}

export async function completeIssue(issueId: string) {
  const supabase = createClient();
  const { error } = await supabase.rpc("complete_stock_issue", { p_issue_id: issueId });
  if (error) throw new Error(error.message);
  revalidatePath(`/kho/xuat/${issueId}`);
  revalidatePath("/kho/xuat");
}
