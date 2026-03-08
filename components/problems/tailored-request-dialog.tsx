"use client";
import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export function TailoredRequestDialog() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [budget, setBudget] = useState("");
  const [preview, setPreview] = useState<string[] | null>(null);
  const { convexUser } = useCurrentUser();
  const submitTailored = useMutation(api.problems.submitTailoredRequest);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!convexUser?._id) return;
    const budgetNum = parseInt(budget, 10);
    if (isNaN(budgetNum) || budgetNum < 3) {
      toast({ title: "Budget must be at least $3 (split into 3 problems)", variant: "destructive" });
      return;
    }
    try {
      const ids = await submitTailored({
        text,
        budget: budgetNum,
        createdBy: convexUser._id,
      });
      setPreview(ids as unknown as string[]);
      toast({
        title: "Tailored request submitted",
        description: `Created ${ids.length} sub-problems.`,
        variant: "success",
      });
      setText("");
      setBudget("");
      setTimeout(() => {
        setPreview(null);
        setOpen(false);
      }, 2000);
    } catch (err: any) {
      toast({
        title: "Submission failed",
        description: err?.message ?? "Something went wrong.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setPreview(null); }}>
      <DialogTrigger asChild>
        <Button variant="outline">Tailored request</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Describe what you need in detail</DialogTitle>
        </DialogHeader>
        {preview ? (
          <div className="space-y-2 rounded-lg bg-white/5 p-4">
            <p className="text-sm font-medium text-[#f1f5f9]">
              We created 3 sub-problems from your request.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-[#94a3b8]">
                Describe what you need
              </label>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Describe your project in detail. We'll split it into 3 sub-problems..."
                rows={8}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[#94a3b8]">
                Total budget ($)
              </label>
              <Input
                type="number"
                min={3}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="Will be split evenly across 3 problems"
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
