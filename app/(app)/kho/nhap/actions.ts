"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getCurrentProfile } from "@/lib/supabase/server";

export type ReceiptItemInput = {
  product_id: string;
  imei1?: string;
  imei2?: string;
  serial_no?: string;
  quantity: number;
  unit_cost: number;
};

export async function createReceipt(input: {
  supplier_id: string | null;
  warehouse_id: string;
  note: string;
  items: ReceiptItemInput[];
}) {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("Chưa đăng nhập");
  if (input.items.length === 0) throw new Error("Phiếu nhập cần ít nhất 1 dòng hàng");

  const code = `PN${Date.now()}`;
  const { data: receipt, error } = await supabase
    .from("purchase_receipts")
    .insert({
      code,
      supplier_id: input.supplier_id || null,
      warehouse_id: input.warehouse_id,
      created_by: profile.id,
      note: input.note,
      status: "DRAFT",
    })
    .select()
    .single();
  if (error) throw new Error(error.message);

  const rows = input.items.map((it) => ({
    receipt_id: receipt.id,
    product_id: it.product_id,
    imei1: it.imei1 || null,
    imei2: it.imei2 || null,
    serial_no: it.serial_no || null,
    quantity: it.quantity,
    unit_cost: it.unit_cost,
    line_total: it.quantity * it.unit_cost,
  }));
  const { error: itemsError } = await supabase.from("purchase_receipt_items").insert(rows);
  if (itemsError) throw new Error(itemsError.message);

  revalidatePath("/kho/nhap");
  redirect(`/kho/nhap/${receipt.id}`);
}

export async function completeReceipt(receiptId: string) {
  const supabase = createClient();
  const { error } = await supabase.rpc("complete_purchase_receipt", { p_receipt_id: receiptId });
  if (error) throw new Error(error.message);
  revalidatePath(`/kho/nhap/${receiptId}`);
  revalidatePath("/kho/nhap");
}
