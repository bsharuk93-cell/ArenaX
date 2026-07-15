import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="bg-brand-gradient bg-clip-text text-7xl font-extrabold text-transparent">404</p>
      <h1 className="text-xl font-bold text-white">Page not found</h1>
      <p className="max-w-sm text-sm text-white/50">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow"
      >
        Back to Home
      </Link>
    </div>
  );
}
