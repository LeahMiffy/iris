"use client";
import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface ClaimButtonProps {
  problemId: Id<"problems">;
  problemBudget?: number;
  isOpen?: boolean;
}

export function ClaimButton({ problemId, problemBudget, isOpen = true }: ClaimButtonProps) {
  const [loading, setLoading] = useState(false);
  const { convexUser, isCertified } = useCurrentUser();
  const claimProblem = useMutation(api.claims.claimProblem);
  const { toast } = useToast();
  const router = useRouter();

  const needsCertification = (problemBudget ?? 0) > 1000 && !isCertified;
  const disabled = loading || !isOpen || needsCertification;

  const handleClaim = async () => {
    if (!convexUser?._id) return;
    setLoading(true);
    try {
      await claimProblem({ problemId, builderId: convexUser._id });
      toast({
        title: "Problem claimed",
        description: "You can now submit a solution.",
        variant: "success",
      });
      router.refresh();
    } catch (err: any) {
      toast({
        title: "Could not claim",
        description: err?.message ?? "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      {needsCertification && (
        <span className="text-xs text-[#ef4444]">Certification required for problems over $1000</span>
      )}
      <Button size="sm" onClick={handleClaim} disabled={disabled}>
        {loading ? "Claiming…" : "Claim"}
      </Button>
    </div>
  );
}
