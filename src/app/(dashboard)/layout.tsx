import React from "react";
import { Sidebar } from "@/components/layout/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 flex max-w-7xl mx-auto w-full">
      <Sidebar />
      <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">{children}</div>
    </div>
  );
}
