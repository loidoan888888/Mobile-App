import { clsx } from "clsx";
import Link from "next/link";

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={clsx("bg-white rounded-lg border border-gray-200 p-4", className)}>{children}</div>;
}

export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-xl font-semibold mt-1">{value}</p>
      {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </Card>
  );
}

export function Badge({ children, tone = "gray" }: { children: React.ReactNode; tone?: "gray" | "green" | "red" | "yellow" | "blue" }) {
  const tones: Record<string, string> = {
    gray: "bg-gray-100 text-gray-700",
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
    yellow: "bg-yellow-100 text-yellow-700",
    blue: "bg-blue-100 text-blue-700",
  };
  return <span className={clsx("text-xs px-2 py-0.5 rounded-full font-medium", tones[tone])}>{children}</span>;
}

export function Button({
  children, variant = "primary", ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" }) {
  const variants: Record<string, string> = {
    primary: "bg-brand text-white hover:opacity-90",
    secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200",
    danger: "bg-red-600 text-white hover:opacity-90",
  };
  return (
    <button
      {...props}
      className={clsx("text-sm px-3 py-1.5 rounded font-medium disabled:opacity-50", variants[variant], props.className)}
    >
      {children}
    </button>
  );
}

export function LinkButton({ href, children, variant = "primary" }: { href: string; children: React.ReactNode; variant?: "primary" | "secondary" }) {
  const variants: Record<string, string> = {
    primary: "bg-brand text-white hover:opacity-90",
    secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200",
  };
  return (
    <Link href={href} className={clsx("text-sm px-3 py-1.5 rounded font-medium inline-block", variants[variant])}>
      {children}
    </Link>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={clsx("border rounded px-2 py-1.5 text-sm w-full", props.className)} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={clsx("border rounded px-2 py-1.5 text-sm w-full", props.className)} />;
}

export function EmptyState({ text }: { text: string }) {
  return <p className="text-sm text-gray-400 text-center py-10">{text}</p>;
}
