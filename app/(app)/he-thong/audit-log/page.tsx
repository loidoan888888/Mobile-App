import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { can, ROLE_LABEL, type Role } from "@/lib/roles";
import { EmptyState } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function AuditLogPage() {
  const profile = await getCurrentProfile();
  if (!profile || !can.viewAuditLog(profile.role as Role)) redirect("/dashboard");

  const supabase = createClient();
  const { data: logs } = await supabase
    .from("audit_logs")
    .select("*, profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Audit Log</h1>
      <div className="bg-white border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr><th className="text-left px-3 py-2">Thời gian</th><th className="text-left px-3 py-2">Người dùng</th>
              <th className="text-left px-3 py-2">Role</th><th className="text-left px-3 py-2">Hành động</th>
              <th className="text-left px-3 py-2">Đối tượng</th></tr>
          </thead>
          <tbody>
            {(logs ?? []).map((l: any) => (
              <tr key={l.id} className="border-t align-top">
                <td className="px-3 py-2 whitespace-nowrap">{new Date(l.created_at).toLocaleString("vi-VN")}</td>
                <td className="px-3 py-2">{l.profiles?.full_name}</td>
                <td className="px-3 py-2">{l.user_role ? ROLE_LABEL[l.user_role as Role] : ""}</td>
                <td className="px-3 py-2">{l.action}</td>
                <td className="px-3 py-2">{l.entity} {l.entity_id ? `#${String(l.entity_id).slice(0, 8)}` : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(logs ?? []).length === 0 && <EmptyState text="Chưa có nhật ký" />}
      </div>
    </div>
  );
}
