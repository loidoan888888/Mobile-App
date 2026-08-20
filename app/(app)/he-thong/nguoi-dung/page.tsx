import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { can, ROLE_LABEL, type Role } from "@/lib/roles";
import { Badge, EmptyState } from "@/components/ui";
import { redirect } from "next/navigation";
import { updateUserRole, updateUserStatus } from "./actions";

export default async function UsersPage() {
  const profile = await getCurrentProfile();
  if (!profile || !can.manageUsers(profile.role as Role)) redirect("/dashboard");

  const supabase = createClient();
  const { data: users } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Người dùng & phân quyền</h1>
      <p className="text-xs text-gray-400">Tài khoản mới tạo qua Supabase Auth sẽ tự động có role mặc định NGƯỜI NHẬP; chỉ Quản lý mới đổi được role.</p>
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr><th className="text-left px-3 py-2">Họ tên</th><th className="text-left px-3 py-2">Role</th>
              <th className="text-left px-3 py-2">Trạng thái</th></tr>
          </thead>
          <tbody>
            {(users ?? []).map((u) => (
              <tr key={u.id} className="border-t">
                <td className="px-3 py-2">{u.full_name}</td>
                <td className="px-3 py-2">
                  <form action={async (fd: FormData) => { "use server"; await updateUserRole(u.id, String(fd.get("role"))); }}
                    className="flex items-center gap-2">
                    <select name="role" defaultValue={u.role} className="border rounded px-2 py-1 text-sm">
                      {Object.entries(ROLE_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                    <button type="submit" className="text-xs text-brand hover:underline">Lưu</button>
                  </form>
                </td>
                <td className="px-3 py-2">
                  <form action={async () => { "use server"; await updateUserStatus(u.id, u.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"); }}>
                    <button type="submit">
                      <Badge tone={u.status === "ACTIVE" ? "green" : "red"}>{u.status === "ACTIVE" ? "Hoạt động" : "Khóa"}</Badge>
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(users ?? []).length === 0 && <EmptyState text="Chưa có người dùng" />}
      </div>
    </div>
  );
}
