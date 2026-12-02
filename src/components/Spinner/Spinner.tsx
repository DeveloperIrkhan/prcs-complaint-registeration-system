import { Loader2 } from "lucide-react";

const Spinner = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <Loader2 className="h-20 w-20 animate-spin text-green-800" />
    </div>
  );
};

export default Spinner;
