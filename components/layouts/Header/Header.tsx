import Link from "next/link";
import AuthNav from "@/components/layouts/AuthNav";
import ThemeToggle from "@/components/layouts/ThemeToggle";

const Header = () => {
  return (
    <div className="fixed top-0 right-0 left-0 z-50 h-[60px] w-full border-b border-line bg-surface py-2 md:h-[76px] md:py-4">
      <div className="flex h-full items-center gap-3 px-4 sm:px-6">
        <h1 className="min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-fg hover:opacity-90"
          >
            <span
              aria-hidden
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-fg"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="5" width="18" height="16" rx="3" />
                <path d="M3 10h18M8 3v4M16 3v4" />
              </svg>
            </span>
            <span className="whitespace-nowrap text-lg font-bold tracking-tight">
              Loa <span className="text-brand">Schedule</span>
            </span>
          </Link>
        </h1>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
          <AuthNav />
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
};

export default Header;
