"use client";
import { useState } from "react";
import { Button, Input, Select } from "@/components/ui";
import { createReceipt, type ReceiptItemInput } from "./actions";

type Option = { id: string; label: string };

export default function ReceiptForm({ suppliers, warehouses, products }: {
  suppliers: Option[]; warehouses: Option[]; products: Option[];
}) {
  const [items, setItems] = useState<ReceiptItemInput[]>([
    { product_id: "", quantity: 1, unit_cost: 0 },
  ]);
  const [supplierId, setSupplierId] = useState("");
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState("");

  function updateItem(i: number, patch: Partial<ReceiptItemInput>) {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  }

  async function onSubmit() {
    setErr("");
    if (!warehouseId) { setErr("Chọn kho"); return; }
    setPending(true);
    try {
      await createReceipt({ supplier_id: supplierId || null, warehouse_id: warehouseId, note, items });
    } catch (e: any) {
      setErr(e.message || "Có lỗi xảy ra");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="bg-white border rounded-lg p-4 space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
          <option value="">-- Nhà cung cấp --</option>
          {suppliers.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </Select>
        <Select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>
          {warehouses.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
        </Select>
        <Input placeholder="Ghi chú" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      <table className="w-full text-sm">
        <thead className="text-xs text-gray-500 uppercase">
          <tr>
            <th className="text-left py-1">Sản phẩm</th>
            <th className="text-left py-1">IMEI 1</th>
            <th className="text-left py-1">IMEI 2</th>
            <th className="text-left py-1">Serial</th>
            <th className="text-left py-1 w-20">SL</th>
            <th className="text-left py-1 w-32">Đơn giá</th>
          </tr>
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
              <td className="py-1 pr-1"><Input value={it.imei1 || ""} onChange={(e) => updateItem(i, { imei1: e.target.value })} /></td>
              <td className="py-1 pr-1"><Input value={it.imei2 || ""} onChange={(e) => updateItem(i, { imei2: e.target.value })} /></td>
              <td className="py-1 pr-1"><Input value={it.serial_no || ""} onChange={(e) => updateItem(i, { serial_no: e.target.value })} /></td>
              <td className="py-1 pr-1">
                <Input type="number" value={it.quantity} onChange={(e) => updateItem(i, { quantity: Number(e.target.value) })} />
              </td>
              <td className="py-1">
                <Input type="number" value={it.unit_cost} onChange={(e) => updateItem(i, { unit_cost: Number(e.target.value) })} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex gap-2">
        <Button type="button" variant="secondary" onClick={() => setItems((p) => [...p, { product_id: "", quantity: 1, unit_cost: 0 }])}>
          + Thêm dòng
        </Button>
        <Button type="button" onClick={onSubmit} disabled={pending}>
          {pending ? "Đang lưu..." : "Tạo phiếu nhập (nháp)"}
        </Button>
      </div>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <p className="text-xs text-gray-400">Sản phẩm có IMEI/Serial phải để số lượng = 1 cho mỗi dòng.</p>
    </div>
  );
}
