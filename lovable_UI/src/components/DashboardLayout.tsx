import { Outlet } from "react-router-dom";
import Topbar from "@/components/Topbar";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Topbar />
      <main className="flex-1 p-4 lg:p-8 overflow-auto">
        <div className="max-w-[1400px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
