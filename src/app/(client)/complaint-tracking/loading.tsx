import PublicPageShell from "@/components/Public/PublicPageShell";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <PublicPageShell active="track">
      <div className="mx-auto max-w-3xl px-4 py-20">
        <div className="rounded-3xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-green-800" />
          <p className="mt-4 text-sm font-medium text-gray-600">
            Loading complaint tracking...
          </p>
        </div>
      </div>
    </PublicPageShell>
  );
}
