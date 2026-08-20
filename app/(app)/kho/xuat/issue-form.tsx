"use client";
import { useState } from "react";
import { Button, Input, Select } from "@/components/ui";
import { createIssue, type IssueItemInput } from "./actions";

type Option = { id: string; label: string };

export default function IssueForm({ warehouses, products }: { warehouses: Option[]; products: Option[] }) {
  const [items, setItems] = useState<IssueItemInput[]>([{ product_id: "", quantity: 1, unit_cost: 0 }]);
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? "");
  const [reason, setReason] = useState("Xuất hủy/điều chuyển");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState("");

  function updateItem(i: number, patch: Partial<IssueItemInput>) {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  }

  async function onSubmit() {
    setErr("");
    setPending(true);
    try {
      await createIssue({ warehouse_id: warehouseId, reason, note, items });
    } catch (e: any) {
      setErr(e.message || "Có lỗi xảy ra");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="bg-white border rounded-lg p-4 space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>
          {warehouses.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
        </Select>
        <Input placeholder="Lý do xuất" value={reason} onChange={(e) => setReason(e.target.value)} />
        <Input placeholder="Ghi chú" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <table className="w-full text-sm">
        <thead className="text-xs text-gray-500 uppercase">
          <tr><th className="text-left py-1">Sản phẩm</th><th className="w-20 text-left py-1">SL</th><th className="w-32 text-left py-1">Đơn giá</th></tr>
        </thead>
        <tbody>
          {items.map((it, i) => (
            <tr key={i} className="border-t">
              <td className="py-1 pr-1">
                <Select value={it.product_id} onChange={(e) => updateItem(i, { product_id: e.target.value })}>
                  <option value="">-- Chọn --</option>
                  {products.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                </Select>
              </td>
              <td className="py-1 pr-1"><Input type="number" value={it.quantity} onChange={(e) => updateItem(i, { quantity: Number(e.target.value) })} /></td>
              <td className="py-1"><Input type="number" value={it.unit_cost} onChange={(e) => updateItem(i, { unit_cost: Number(e.target.value) })} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex gap-2">
        <Button type="button" variant="secondary" onClick={() => setItems((p) => [...p, { product_id: "", quantity: 1, unit_cost: 0 }])}>+ Thêm dòng</Button>
        <Button type="button" onClick={onSubmit} disabled={pending}>{pending ? "Đang lưu..." : "Tạo phiếu xuất (nháp)"}</Button>
      </div>
      {err && <p className="text-sm text-red-600">{err}</p>}
    </div>
  );
}
