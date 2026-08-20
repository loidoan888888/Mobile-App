import Link from "next/link";
const items = [
  { href: "/bao-cao/nhap", label: "Báo cáo nhập" },
  { href: "/bao-cao/xuat", label: "Báo cáo xuất" },
  { href: "/kho/ton", label: "Báo cáo tồn" },
  { href: "/bao-cao/doanh-thu", label: "Báo cáo doanh thu" },
  { href: "/bao-cao/loi-nhuan", label: "Báo cáo lợi nhuận" },
];
export default function BaoCaoPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Báo cáo</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className="bg-white border rounded-lg p-4 text-sm hover:border-brand">{i.label}</Link>
        ))}
      </div>
    </div>
  );
}
