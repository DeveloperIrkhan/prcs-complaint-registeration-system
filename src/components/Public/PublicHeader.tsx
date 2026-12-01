import { images } from "@/app/Images";
import Image from "next/image";
import Link from "next/link";

type PublicHeaderProps = {
  active?: "home" | "track" | "register";
};

const navigation = [
  { key: "home", label: "Home", href: "/" },
  { key: "register", label: "File a complaint", href: "/register-complaint" },
  { key: "track", label: "Track complaint", href: "/complaint-tracking" }
] as const;

const PublicHeader = ({ active }: PublicHeaderProps) => {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src={images.Logo}
            width={48}
            height={48}
            alt="IHRA logo"
            className="h-11 w-11 object-contain"
          />
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-green-800">
              IHRA
            </p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-gray-500">
              Complaint portal
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
          {navigation.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`transition hover:text-green-800 ${
                active === item.key
                  ? "font-semibold text-green-800"
                  : "text-gray-600"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/auth"
            className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-green-800 transition hover:bg-green-50 sm:block"
          >
            Staff sign in
          </Link>
          <Link
            href="/register-complaint"
            className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-900"
          >
            File a complaint
          </Link>
        </div>
      </div>
    </header>
  );
};

export default PublicHeader;
