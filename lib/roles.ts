export type Role = "NGUOI_NHAP" | "KE_TOAN" | "QUAN_LY" | "BAN_DIEU_HANH";

export const ROLE_LABEL: Record<Role, string> = {
  NGUOI_NHAP: "Người nhập",
  KE_TOAN: "Kế toán",
  QUAN_LY: "Quản lý",
  BAN_DIEU_HANH: "Ban điều hành",
};

/** Central permission matrix mirroring the RLS policies in Supabase.
 *  IMPORTANT: this only controls what the UI shows/hides. The real
 *  enforcement lives in the database (see supabase/migrations/0002_rls.sql).
 */
export const can = {
  manageProducts: (r: Role) => r === "QUAN_LY",
  manageSuppliers: (r: Role) => r === "KE_TOAN" || r === "QUAN_LY",
  manageCustomers: (r: Role) => r === "KE_TOAN" || r === "QUAN_LY",
  createReceiptOrIssue: (r: Role) => r === "NGUOI_NHAP" || r === "QUAN_LY",
  approveReceiptOrIssue: (r: Role) => r === "KE_TOAN" || r === "QUAN_LY",
  sell: (r: Role) => r === "NGUOI_NHAP" || r === "KE_TOAN" || r === "QUAN_LY",
  viewReports: (r: Role) => r !== "NGUOI_NHAP",
  manageUsers: (r: Role) => r === "QUAN_LY",
  viewAuditLog: (r: Role) => r === "KE_TOAN" || r === "QUAN_LY" || r === "BAN_DIEU_HANH",
  confirmReturn: (r: Role) => r === "KE_TOAN" || r === "QUAN_LY",
  confirmStockCount: (r: Role) => r === "KE_TOAN" || r === "QUAN_LY",
};

export function formatVND(n: number | null | undefined) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n ?? 0);
}
