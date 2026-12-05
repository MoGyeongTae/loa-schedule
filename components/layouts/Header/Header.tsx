import Link from "next/link";
import AuthNav from "@/components/layouts/AuthNav";
import ThemeToggle from "@/components/layouts/ThemeToggle";

const Header = () => {
  return (
    <div className="fixed top-0 right-0 left-0 z-50 h-[76px] w-full border-b border-line bg-surface py-4">
      <div className="flex h-full items-center px-6">
        <h1 className="text-fg">
          <Link href="/">Loa Schedule</Link>
        </h1>
        <div className="ml-auto flex items-center gap-3">
          <AuthNav />
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
};

export default Header;
