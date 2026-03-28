import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Account } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

const Transfer = () => {
  const queryClient = useQueryClient();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ["accounts"],
    queryFn: async () => {
      const res = await api<{ accounts: Account[] }>("/api/accounts");
      return res.accounts;
    },
  });

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (from === to) {
      toast.error("Source and destination must be different");
      return;
    }
    const val = parseFloat(amount);
    const srcAcc = accounts.find((a) => a.id === from);
    if (!srcAcc || val > srcAcc.balance) {
      toast.error("Insufficient funds");
      return;
    }
    setLoading(true);
    try {
      await api("/api/transfers", {
        method: "POST",
        body: JSON.stringify({
          fromAccountId: from,
          toAccountId: to,
          amount: val,
          description: description || undefined,
        }),
      });
      setSuccess(true);
      toast.success(`Transferred ${fmt(val)} successfully`);
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      await queryClient.invalidateQueries({ queryKey: ["accounts"] });
      await queryClient.invalidateQueries({ queryKey: ["transactions"] });
      setTimeout(() => {
        setSuccess(false);
        setFrom("");
        setTo("");
        setAmount("");
        setDescription("");
      }, 2000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Transfer failed");
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-lg">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Transfer</h1>
        <p className="text-muted-foreground mt-1">Move money between accounts</p>
      </div>

      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">New Transfer</CardTitle>
        </CardHeader>
        <CardContent>
          {success ? (
            <div className="flex flex-col items-center py-10 gap-3">
              <CheckCircle2 className="h-16 w-16 text-accent" />
              <p className="text-lg font-semibold">Transfer Complete</p>
            </div>
          ) : (
            <form onSubmit={handleTransfer} className="space-y-5">
              <div className="space-y-2">
                <Label>From Account</Label>
                <Select value={from} onValueChange={setFrom}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select source account" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {acc.name} ({fmt(acc.balance)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-center">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <ArrowRight className="h-4 w-4 text-primary" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>To Account</Label>
                <Select value={to} onValueChange={setTo}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select destination" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {acc.name} ({fmt(acc.balance)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Amount</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Description (optional)</Label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What's this for?"
                />
              </div>

              <Button type="submit" className="w-full h-11" disabled={loading || !from || !to || !amount}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Transfer"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Transfer;
