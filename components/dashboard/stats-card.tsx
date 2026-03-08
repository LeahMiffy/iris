import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: string;
  className?: string;
}

export function StatsCard({ title, value, icon: Icon, trend, className }: StatsCardProps) {
  return (
    <Card className={cn("transition-shadow hover:shadow-lg", className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#94a3b8]">{title}</p>
            <p className="mt-2 text-2xl font-bold text-[#f1f5f9]">{value}</p>
            {trend && (
              <p className="mt-1 text-xs text-[#94a3b8]">{trend}</p>
            )}
          </div>
          {Icon && (
            <div className="rounded-lg bg-white/5 p-3">
              <Icon className="h-6 w-6 text-[#6366f1]" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
