import { ReactNode } from "react";
import PublicFooter from "./PublicFooter";
import PublicHeader from "./PublicHeader";

type PublicPageShellProps = {
  children: ReactNode;
  active?: "home" | "track" | "register";
};

const PublicPageShell = ({ children, active }: PublicPageShellProps) => {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicHeader active={active} />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
};

export default PublicPageShell;
