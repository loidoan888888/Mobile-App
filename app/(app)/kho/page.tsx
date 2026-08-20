import Link from "next/link";
const items = [
  { href: "/kho/nhap", label: "Nhập kho" },
  { href: "/kho/xuat", label: "Xuất kho" },
  { href: "/kho/ton", label: "Tồn kho" },
  { href: "/kho/kiem-ke", label: "Kiểm kê" },
];
export default function KhoPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Kho</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className="bg-white border rounded-lg p-4 text-sm hover:border-brand">
            {i.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
