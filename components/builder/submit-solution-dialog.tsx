"use client";
import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface SubmitSolutionDialogProps {
  problemId: Id<"problems">;
}

export function SubmitSolutionDialog({ problemId }: SubmitSolutionDialogProps) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const [successAmount, setSuccessAmount] = useState<number | null>(null);
  const { convexUser } = useCurrentUser();
  const submitSolution = useMutation(api.solutions.submitSolution);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!convexUser?._id) return;
    try {
      const result = await submitSolution({
        problemId,
        builderId: convexUser._id,
        content,
      });
      setSuccessAmount((result as { amount: number }).amount);
      toast({
        title: "Solution submitted",
        description: `Payment of $${(result as { amount: number }).amount} will be credited upon approval.`,
        variant: "success",
      });
      setTimeout(() => {
        setOpen(false);
        setContent("");
        setSuccessAmount(null);
      }, 2500);
    } catch (err: any) {
      toast({
        title: "Submission failed",
        description: err?.message ?? "Something went wrong.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setSuccessAmount(null); }}>
      <DialogTrigger asChild>
        <Button size="sm">Submit Solution</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Submit your solution</DialogTitle>
        </DialogHeader>
        {successAmount !== null ? (
          <div className="rounded-lg bg-[#10b981]/10 p-4 text-center">
            <p className="font-medium text-[#10b981]">Solution submitted!</p>
            <p className="mt-1 text-sm text-[#94a3b8]">
              Payment of ${successAmount} will be credited once the business approves.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-[#94a3b8]">
                Solution
              </label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Describe your solution, attach links, or paste deliverables..."
                rows={8}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Submit</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
