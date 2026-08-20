# Quản lý cửa hàng bán điện thoại

App quản lý bán điện thoại: danh mục sản phẩm + IMEI, nhà cung cấp, khách hàng,
nhập/xuất kho, bán hàng (POS), đổi trả/bảo hành, kiểm kê, sổ kho (ledger),
báo cáo, dashboard, audit log, RBAC 4 role + Supabase RLS.

Stack: **Next.js 14 (App Router) + TypeScript + Tailwind · Supabase (Postgres, Auth, RLS) · Vercel · GitHub**

---

## 0. Việc cần bạn làm trước (10–15 phút)

Bạn cần 3 tài khoản miễn phí, nếu chưa có:
- GitHub: https://github.com/signup
- Supabase: https://supabase.com/dashboard
- Vercel: https://vercel.com/signup (đăng nhập bằng GitHub cho tiện)

## 1. Tạo project Supabase

1. Vào https://supabase.com/dashboard → **New project**.
2. Đặt tên, chọn mật khẩu database (lưu lại), chọn region gần bạn (Singapore).
3. Đợi ~2 phút để project khởi tạo xong.
4. Vào **SQL Editor** (menu bên trái) → **New query**.
5. Mở lần lượt 4 file trong thư mục `supabase/migrations/` của gói này theo
   đúng thứ tự, copy toàn bộ nội dung, dán vào SQL Editor, bấm **Run**:
   - `0001_schema.sql`
   - `0002_rls.sql`
   - `0003_functions.sql`
   - `0004_seed.sql`
6. Vào **Project Settings → API**. Ghi lại 3 giá trị, sẽ dùng ở bước 3:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (bí mật, không lộ ra frontend)

### Tạo tài khoản Quản lý đầu tiên

1. Vào **Authentication → Users → Add user** → nhập email/mật khẩu cho bạn.
2. Vào lại **SQL Editor**, chạy (thay UUID bằng UUID của user vừa tạo, xem ở
   cột `UID` trong danh sách Users):
   ```sql
   update profiles set role = 'QUAN_LY' where id = '<uuid-vừa-tạo>';
   ```
3. Đây là tài khoản bạn sẽ dùng để đăng nhập app lần đầu và tự tạo thêm nhân
   viên khác từ màn **Hệ thống → Người dùng** (tài khoản mới đăng ký sẽ mặc
   định role NGƯỜI NHẬP, bạn đổi role tại đây).

## 2. Đưa code lên GitHub

Cách dễ nhất — dùng giao diện web, không cần cài Git:

1. Vào https://github.com/new → đặt tên repo (vd `phone-shop-app`) → **Create repository**.
2. Trong repo vừa tạo, bấm **Add file → Upload files**.
3. Kéo thả **toàn bộ nội dung** trong thư mục app đã tải về (giữ nguyên cấu
   trúc thư mục `app/`, `lib/`, `supabase/`, v.v.) vào cửa sổ upload.
4. Bấm **Commit changes**.

(Nếu bạn quen dùng Git: `git init && git add . && git commit -m "init" && git remote add origin <repo-url> && git push -u origin main`.)

## 3. Deploy lên Vercel

1. Vào https://vercel.com/new → **Import** repo GitHub vừa tạo.
2. Ở bước cấu hình, mở **Environment Variables**, thêm 3 biến (lấy từ bước 1.6):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. Bấm **Deploy**. Vercel sẽ tự `npm install` + `next build` + phát hành link
   dạng `https://phone-shop-app-xxxx.vercel.app`.
4. Mở link, đăng nhập bằng tài khoản Quản lý đã tạo ở bước 1.

Từ nay, mỗi lần bạn sửa file trên GitHub (hoặc `git push`), Vercel tự động
build & deploy lại — không cần thao tác gì thêm.

---

## Cấu trúc thư mục

```
app/(app)/          # các trang sau khi đăng nhập (sidebar: Dashboard, Bán hàng, Kho, Danh mục, Báo cáo, Hệ thống)
app/login/          # trang đăng nhập
lib/supabase/        # Supabase client (browser + server)
lib/roles.ts          # bảng phân quyền dùng cho UI (thực thi thật nằm ở RLS trong Postgres)
components/ui.tsx     # các thành phần UI dùng chung (Button, Card, Badge, Table cell, ...)
supabase/migrations/  # toàn bộ schema, RLS, function nghiệp vụ — nguồn sự thật của hệ thống
middleware.ts          # bảo vệ route: chưa đăng nhập → về /login
```

## Nguyên tắc đã áp dụng theo yêu cầu

- **Không phân quyền chỉ ở frontend**: mọi bảng đều bật Row Level Security;
  các thao tác nghiệp vụ quan trọng (hoàn tất nhập/xuất/bán, đổi trả, kiểm kê)
  chạy qua Postgres function `SECURITY DEFINER`, tự kiểm tra role, khóa dòng
  (`for update`) để chống double-submit / bán trùng IMEI / ghi kho hai lần.
- **Giá vốn & lợi nhuận** tính lại ở backend (function `complete_sale`), không
  tin số liệu từ frontend gửi lên.
- **Sổ kho (inventory_transactions)** là nguồn dữ liệu tồn thật, không chỉ có
  cột `current_stock`; báo cáo tồn dùng function `get_stock_report`.
- **Audit log** chỉ ghi được qua function nội bộ (`log_audit`, hoặc tự động
  trong các function hoàn tất nghiệp vụ) — client không tự insert được.
- **Không hard delete** dữ liệu nghiệp vụ (sản phẩm, NCC, IMEI...) — chỉ đổi
  trạng thái ACTIVE/INACTIVE, hoặc chuyển trạng thái IMEI.

## Những gì đã hoàn thành

- Database đầy đủ theo mục 24 của yêu cầu: toàn bộ bảng, enum, PK/FK/UNIQUE/
  CHECK/INDEX, RLS theo 4 role, các RPC function nghiệp vụ chính (nhập, xuất,
  bán, đổi trả, kiểm kê, audit, báo cáo tồn), trigger tạo profile tự động khi
  có user Auth mới.
- Auth + RBAC + middleware bảo vệ route.
- Danh mục: sản phẩm, IMEI/Serial (tìm kiếm), nhà cung cấp, khách hàng.
- Nhập kho / Xuất kho: tạo phiếu nhiều dòng, duyệt & ghi kho atomic.
- Bán hàng (POS): tìm theo IMEI hoặc sản phẩm, giỏ hàng, tính tiền thừa, thanh
  toán — backend tự tính lại giá vốn/lợi nhuận và khóa IMEI chống bán trùng.
- Đổi trả/bảo hành và Kiểm kê: có bảng danh sách + hành động xác nhận (form
  nhập chi tiết dòng hàng cho 2 màn này làm ở mức cơ bản, xem phần "còn thiếu").
- Dashboard, Báo cáo tồn/nhập/xuất/doanh thu/lợi nhuận, Audit Log, quản lý
  người dùng/role.

## Còn thiếu / nên làm tiếp

- Form tạo chi tiết cho Đổi trả và Kiểm kê hiện đơn giản (chưa có UI chọn
  từng IMEI/sản phẩm như màn Nhập/Xuất kho) — nên bổ sung tương tự.
- Import/Export Excel (mục 16) chưa code — nên dùng thư viện `xlsx` đã thêm
  sẵn trong `package.json`, làm theo luồng UPLOAD → VALIDATE → PREVIEW →
  CONFIRM → IMPORT như yêu cầu.
- Chưa viết test tự động (mục 31) — nên thêm Playwright/Vitest cho các luồng
  đăng nhập, bán hàng, không bán trùng IMEI, không xuất vượt tồn.
- UI dùng Tailwind thuần (chưa cài shadcn/ui qua CLI vì môi trường tạo file
  này không có mạng để chạy `npx shadcn`) — bạn có thể chạy `npx shadcn@latest init`
  sau khi tải project về máy có mạng để thay dần các component nếu muốn đúng
  100% theo công nghệ đề bài.
- Toàn bộ code **chưa được build/chạy thử thực tế** (môi trường tạo file này
  không có kết nối mạng để `npm install`) — khi deploy lần đầu, nếu Vercel
  báo lỗi build, gửi lại log lỗi để sửa tiếp; các lỗi khả dĩ nhất là thiếu
  kiểu dữ liệu TypeScript nhỏ, dễ sửa.

## Chạy thử ở máy local (tuỳ chọn)

```bash
npm install
cp .env.example .env.local   # rồi điền 3 giá trị Supabase vào
npm run dev
```
