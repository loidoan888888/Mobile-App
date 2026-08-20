import { login } from "./actions";

export default function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-light">
      <form action={login} className="bg-white rounded-lg shadow-sm p-8 w-full max-w-sm space-y-4">
        <h1 className="text-lg font-semibold text-center">Quản lý cửa hàng điện thoại</h1>
        {searchParams?.error && (
          <p className="text-sm text-red-600 bg-red-50 rounded px-3 py-2">{searchParams.error}</p>
        )}
        <div>
          <label className="text-sm text-gray-600">Email</label>
          <input name="email" type="email" required className="mt-1 w-full border rounded px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="text-sm text-gray-600">Mật khẩu</label>
          <input name="password" type="password" required className="mt-1 w-full border rounded px-3 py-2 text-sm" />
        </div>
        <button type="submit" className="w-full bg-brand text-white rounded py-2 text-sm font-medium">
          Đăng nhập
        </button>
      </form>
    </div>
  );
}
