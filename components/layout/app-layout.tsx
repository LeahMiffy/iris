"use client";
import { Sidebar } from "./sidebar";
import { Header } from "./header";

interface AppLayoutProps {
  children: React.ReactNode;
  title: string;
}

export function AppLayout({ children, title }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-[#0a0f1a]">
      <Sidebar />
      <div className="pl-64">
        <Header title={title} />
        <main className="min-h-[calc(100vh-3.5rem)] p-6">{children}</main>
      </div>
    </div>
  );
}
