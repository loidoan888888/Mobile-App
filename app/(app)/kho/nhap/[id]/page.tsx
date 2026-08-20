import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { can, formatVND, type Role } from "@/lib/roles";
import { Badge, Button, EmptyState } from "@/components/ui";
import { completeReceipt } from "../actions";
import { notFound } from "next/navigation";

export default async function ReceiptDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  const canApprove = profile ? can.approveReceiptOrIssue(profile.role as Role) : false;

  const { data: receipt } = await supabase
    .from("purchase_receipts").select("*, suppliers(name), warehouses(name)").eq("id", params.id).single();
  if (!receipt) notFound();
  const { data: items } = await supabase
    .from("purchase_receipt_items").select("*, products(code, name)").eq("receipt_id", params.id);

  async function approve() {
    "use server";
    await completeReceipt(params.id);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Phiếu nhập {receipt.code}</h1>
          <p className="text-sm text-gray-500">{receipt.suppliers?.name} · {receipt.warehouses?.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={receipt.status === "COMPLETED" ? "green" : "gray"}>{receipt.status}</Badge>
          {canApprove && receipt.status !== "COMPLETED" && receipt.status !== "CANCELLED" && (
            <form action={approve}><Button type="submit">Duyệt & ghi kho</Button></form>
          )}
        </div>
      </div>

      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-3 py-2">Sản phẩm</th><th className="text-left px-3 py-2">IMEI/Serial</th>
              <th className="text-right px-3 py-2">SL</th><th className="text-right px-3 py-2">Đơn giá</th>
              <th className="text-right px-3 py-2">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {(items ?? []).map((it: any) => (
              <tr key={it.id} className="border-t">
                <td className="px-3 py-2">{it.products?.code} — {it.products?.name}</td>
                <td className="px-3 py-2">{[it.imei1, it.imei2, it.serial_no].filter(Boolean).join(" / ")}</td>
                <td className="px-3 py-2 text-right">{it.quantity}</td>
                <td className="px-3 py-2 text-right">{formatVND(it.unit_cost)}</td>
                <td className="px-3 py-2 text-right">{formatVND(it.line_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(items ?? []).length === 0 && <EmptyState text="Phiếu chưa có dòng hàng" />}
      </div>
    </div>
  );
}
