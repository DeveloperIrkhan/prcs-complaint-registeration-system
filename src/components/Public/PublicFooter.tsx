import { images } from "@/app/Images";
import Image from "next/image";
import Link from "next/link";

const portalLinks = [
  { label: "File a complaint", href: "/register-complaint" },
  { label: "Track a complaint", href: "/complaint-tracking" },
  { label: "Staff sign in", href: "/auth" }
];

const informationLinks = [
  { label: "Services", href: "/#services" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Home", href: "/" }
];

const PublicFooter = () => {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-start md:justify-between md:px-6">
        <div className="max-w-sm">
          <div className="flex items-center gap-3">
            <Image
              src={images.Logo}
              width={44}
              height={44}
              alt="IHRA logo"
              className="h-10 w-10 object-contain"
            />
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-green-800">
                IHRA
              </p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-gray-500">
                IT Support Management System
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-5 text-gray-500">
            Islamabad Healthcare Regulatory Authority. Committed to safer, more
            accountable healthcare services for the people of Islamabad.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-sm">
          <div>
            <p className="font-semibold text-gray-800">Portal</p>
            <div className="mt-3 space-y-2 text-gray-500">
              {portalLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="block hover:text-green-800"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="font-semibold text-gray-800">Information</p>
            <div className="mt-3 space-y-2 text-gray-500">
              {informationLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="block hover:text-green-800"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 py-4">
        <p className="text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Islamabad Healthcare Regulatory Authority. All
          rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default PublicFooter;
