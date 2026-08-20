import Link from "next/link";
const items = [
  { href: "/he-thong/nguoi-dung", label: "Người dùng & phân quyền" },
  { href: "/he-thong/audit-log", label: "Audit Log" },
];
export default function HeThongPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Hệ thống</h1>
      <div className="grid grid-cols-2 gap-4">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className="bg-white border rounded-lg p-4 text-sm hover:border-brand">{i.label}</Link>
        ))}
      </div>
    </div>
  );
}
