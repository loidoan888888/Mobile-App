import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { ROLE_LABEL, can, type Role } from "@/lib/roles";
import { logout } from "../login/actions";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/ban-hang", label: "Bán hàng" },
  { href: "/kho", label: "Kho" },
  { href: "/danh-muc", label: "Danh mục" },
  { href: "/bao-cao", label: "Báo cáo" },
  { href: "/he-thong", label: "Hệ thống" },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.status !== "ACTIVE") {
    redirect(`/login?error=${encodeURIComponent("Tài khoản đã bị khóa")}`);
  }

  const nav = NAV.filter((item) => {
    if (item.href === "/bao-cao") return can.viewReports(profile.role as Role);
    return true;
  });

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
        <div className="px-4 py-4 border-b">
          <p className="font-semibold text-sm">Cửa hàng điện thoại</p>
        </div>
        <nav className="flex-1 py-2">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-light hover:text-brand"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="px-4 py-3 border-t text-xs text-gray-500">
          <p className="font-medium text-gray-800">{profile.full_name}</p>
          <p>{ROLE_LABEL[profile.role as Role]}</p>
          <form action={logout}>
            <button className="mt-2 text-brand hover:underline">Đăng xuất</button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-6 max-w-6xl">{children}</main>
    </div>
  );
}
