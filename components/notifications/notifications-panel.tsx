"use client";
import { useState } from "react";
import { Bell } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function NotificationsPanel() {
  const [open, setOpen] = useState(false);
  const { convexUser } = useCurrentUser();
  const notifications = useQuery(
    api.notifications.getMyNotifications,
    convexUser?._id ? { userId: convexUser._id } : "skip"
  );
  const markRead = useMutation(api.notifications.markRead);
  const markAllRead = useMutation(api.notifications.markAllRead);

  const unreadCount =
    notifications?.filter((n: { read: boolean }) => !n.read).length ?? 0;

  const handleMarkAllRead = () => {
    if (convexUser?._id) markAllRead({ userId: convexUser._id });
  };

  const handleMarkOne = (id: string) => {
    markRead({ notificationId: id as any });
  };

  if (!convexUser) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#6366f1] text-[10px] font-medium text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Notifications</SheetTitle>
        </SheetHeader>
        <div className="mt-4 flex flex-col gap-2">
          {notifications === undefined ? (
            <>
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </>
          ) : notifications.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#94a3b8]">
              No notifications yet.
            </p>
          ) : (
            <>
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="self-end text-[#6366f1]"
                  onClick={handleMarkAllRead}
                >
                  Mark all read
                </Button>
              )}
              {notifications.map((n: { _id: string; type: string; message: string; read: boolean; createdAt: number }) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => handleMarkOne(n._id)}
                  className={cn(
                    "flex w-full flex-col gap-1 rounded-lg border border-white/10 p-3 text-left transition-colors hover:bg-white/5",
                    !n.read && "bg-[#6366f1]/10"
                  )}
                >
                  <span className="text-sm font-medium text-[#f1f5f9]">
                    {n.type}
                  </span>
                  <span className="text-sm text-[#94a3b8]">{n.message}</span>
                  <span className="text-xs text-[#94a3b8]/80">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </button>
              ))}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
