import Link from "next/link";
const items = [
  { href: "/danh-muc/san-pham", label: "Sản phẩm" },
  { href: "/danh-muc/imei", label: "IMEI / Serial" },
  { href: "/danh-muc/ncc", label: "Nhà cung cấp" },
  { href: "/danh-muc/khach-hang", label: "Khách hàng" },
];
export default function DanhMucPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Danh mục</h1>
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
