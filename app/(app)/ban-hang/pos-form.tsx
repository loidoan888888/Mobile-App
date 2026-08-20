"use client";
import { useMemo, useState } from "react";
import { Button, Input, Select } from "@/components/ui";
import { formatVND } from "@/lib/roles";
import { checkoutSale, searchImeiOrProduct, type CartItem } from "./actions";
import { useRouter } from "next/navigation";

type ProductOpt = { id: string; code: string; name: string; selling_price: number };
type CustomerOpt = { id: string; label: string };
type WarehouseOpt = { id: string; label: string };

type CartLine = CartItem & { label: string };

export default function PosForm({ products, customers, warehouses }: {
  products: ProductOpt[]; customers: CustomerOpt[]; warehouses: WarehouseOpt[];
}) {
  const router = useRouter();
  const [imeiTerm, setImeiTerm] = useState("");
  const [imeiResults, setImeiResults] = useState<any[]>([]);
  const [productTerm, setProductTerm] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? "");
  const [discount, setDiscount] = useState(0);
  const [amountPaid, setAmountPaid] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "TRANSFER" | "OTHER">("CASH");
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState("");
  const [successCode, setSuccessCode] = useState("");

  const filteredProducts = useMemo(() => {
    if (!productTerm) return [];
    const t = productTerm.toLowerCase();
    return products.filter((p) => p.code.toLowerCase().includes(t) || p.name.toLowerCase().includes(t)).slice(0, 8);
  }, [productTerm, products]);

  async function onImeiSearch(term: string) {
    setImeiTerm(term);
    if (term.length < 3) { setImeiResults([]); return; }
    const results = await searchImeiOrProduct(term);
    setImeiResults(results);
  }

  function addImeiToCart(r: any) {
    setCart((prev) => [...prev, {
      product_id: r.product_id, imei_id: r.id,
      label: `${r.products?.code} — IMEI ${r.imei1 || r.serial_no}`,
      quantity: 1, unit_price: r.selling_price ?? r.products?.selling_price ?? 0, discount: 0,
    }]);
    setImeiTerm(""); setImeiResults([]);
  }

  function addProductToCart(p: ProductOpt) {
    setCart((prev) => [...prev, { product_id: p.id, label: `${p.code} — ${p.name}`, quantity: 1, unit_price: p.selling_price, discount: 0 }]);
    setProductTerm("");
  }

  function updateLine(i: number, patch: Partial<CartLine>) {
    setCart((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  }
  function removeLine(i: number) {
    setCart((prev) => prev.filter((_, idx) => idx !== i));
  }

  const subtotal = cart.reduce((s, l) => s + l.unit_price * l.quantity, 0);
  const lineDiscounts = cart.reduce((s, l) => s + l.discount, 0);
  const netSales = subtotal - lineDiscounts - discount;
  const change = Math.max(amountPaid - netSales, 0);

  async function onCheckout() {
    setErr(""); setSuccessCode("");
    if (!warehouseId) { setErr("Chọn kho"); return; }
    if (cart.length === 0) { setErr("Giỏ hàng trống"); return; }
    setPending(true);
    try {
      const items: CartItem[] = cart.map((l, i) => ({
        product_id: l.product_id, imei_id: l.imei_id, quantity: l.quantity,
        unit_price: l.unit_price, discount: l.discount + (i === 0 ? discount : 0),
      }));
      const saleId = await checkoutSale({
        customer_id: customerId || null, warehouse_id: warehouseId, amount_paid: amountPaid,
        payment_method: paymentMethod, note: "", items,
      });
      setSuccessCode(saleId);
      setCart([]); setAmountPaid(0); setDiscount(0);
      router.refresh();
    } catch (e: any) {
      setErr(e.message || "Có lỗi xảy ra");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 space-y-3">
        <div className="bg-white border rounded-lg p-4 space-y-2">
          <p className="text-sm font-medium">Tìm theo IMEI / Serial</p>
          <Input placeholder="Nhập IMEI hoặc Serial..." value={imeiTerm} onChange={(e) => onImeiSearch(e.target.value)} />
          {imeiResults.length > 0 && (
            <ul className="border rounded divide-y text-sm">
              {imeiResults.map((r) => (
                <li key={r.id} className="p-2 flex justify-between items-center hover:bg-gray-50 cursor-pointer" onClick={() => addImeiToCart(r)}>
                  <span>{r.products?.code} — {r.products?.name} — IMEI {r.imei1 || r.serial_no}</span>
                  <span>{formatVND(r.selling_price ?? r.products?.selling_price)}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="text-sm font-medium pt-2">Hoặc tìm sản phẩm (không IMEI)</p>
          <Input placeholder="Mã / tên sản phẩm..." value={productTerm} onChange={(e) => setProductTerm(e.target.value)} />
          {filteredProducts.length > 0 && (
            <ul className="border rounded divide-y text-sm">
              {filteredProducts.map((p) => (
                <li key={p.id} className="p-2 flex justify-between items-center hover:bg-gray-50 cursor-pointer" onClick={() => addProductToCart(p)}>
                  <span>{p.code} — {p.name}</span><span>{formatVND(p.selling_price)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr><th className="text-left px-3 py-2">Sản phẩm</th><th className="w-16 text-right px-3 py-2">SL</th>
                <th className="w-32 text-right px-3 py-2">Đơn giá</th><th className="w-28 text-right px-3 py-2">Giảm giá</th>
                <th className="text-right px-3 py-2">Thành tiền</th><th></th></tr>
            </thead>
            <tbody>
              {cart.map((l, i) => (
                <tr key={i} className="border-t">
                  <td className="px-3 py-2">{l.label}</td>
                  <td className="px-3 py-2 text-right">
                    <input type="number" value={l.quantity} disabled={!!l.imei_id} min={1}
                      onChange={(e) => updateLine(i, { quantity: Number(e.target.value) })}
                      className="w-14 border rounded px-1 text-right" />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <input type="number" value={l.unit_price} onChange={(e) => updateLine(i, { unit_price: Number(e.target.value) })}
                      className="w-24 border rounded px-1 text-right" />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <input type="number" value={l.discount} onChange={(e) => updateLine(i, { discount: Number(e.target.value) })}
                      className="w-20 border rounded px-1 text-right" />
                  </td>
                  <td className="px-3 py-2 text-right">{formatVND(l.unit_price * l.quantity - l.discount)}</td>
                  <td className="px-3 py-2"><button className="text-red-500 text-xs" onClick={() => removeLine(i)}>Xóa</button></td>
                </tr>
              ))}
              {cart.length === 0 && (
                <tr><td colSpan={6} className="text-center text-gray-400 py-6">Giỏ hàng trống</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border rounded-lg p-4 space-y-3 h-fit">
        <Select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>
          {warehouses.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
        </Select>
        <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          <option value="">-- Khách lẻ --</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </Select>
        <div className="text-sm space-y-1">
          <div className="flex justify-between"><span>Tạm tính</span><span>{formatVND(subtotal)}</span></div>
          <div className="flex justify-between items-center">
            <span>Giảm giá thêm</span>
            <input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="w-24 border rounded px-1 text-right" />
          </div>
          <div className="flex justify-between font-medium"><span>Tổng tiền</span><span>{formatVND(netSales)}</span></div>
        </div>
        <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as any)}>
          <option value="CASH">Tiền mặt</option>
          <option value="TRANSFER">Chuyển khoản</option>
          <option value="OTHER">Khác</option>
        </Select>
        <div>
          <label className="text-xs text-gray-500">Tiền khách đưa</label>
          <Input type="number" value={amountPaid} onChange={(e) => setAmountPaid(Number(e.target.value))} />
        </div>
        <div className="flex justify-between text-sm"><span>Tiền thừa</span><span>{formatVND(change)}</span></div>
        <Button className="w-full" onClick={onCheckout} disabled={pending}>{pending ? "Đang xử lý..." : "Thanh toán"}</Button>
        {err && <p className="text-sm text-red-600">{err}</p>}
        {successCode && <p className="text-sm text-green-600">Bán hàng thành công.</p>}
      </div>
    </div>
  );
}
