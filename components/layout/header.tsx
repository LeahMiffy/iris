"use client";
import { UserButton } from "@clerk/nextjs";
import { Bell } from "lucide-react";
import { NotificationsPanel } from "@/components/notifications/notifications-panel";

interface HeaderProps {
  title: string;
}

export function Header({ title }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-[#0a0f1a]/95 px-6 backdrop-blur-md">
      <h1 className="text-lg font-semibold text-[#f1f5f9]">{title}</h1>
      <div className="flex items-center gap-4">
        <NotificationsPanel />
        <UserButton afterSignOutUrl="/" />
      </div>
    </header>
  );
}
