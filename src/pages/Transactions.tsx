import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Transaction } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { ArrowDownLeft, ArrowUpRight, Inbox, Search } from "lucide-react";
import { format } from "date-fns";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Math.abs(n));

function TransactionsSkeleton() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="space-y-2">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-48" />
      </div>
      <Skeleton className="h-10 w-full" />
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-10 w-40" />
      </div>
      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-[4.5rem] rounded-lg" />
        ))}
      </div>
    </div>
  );
}

const Transactions = () => {
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const queryKey = ["transactions", dateFrom, dateTo] as const;

  const { data: transactions = [], isLoading, isError } = useQuery({
    queryKey,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (dateFrom) params.set("from", dateFrom);
      if (dateTo) params.set("to", dateTo);
      const q = params.toString();
      const res = await api<{ transactions: Transaction[] }>(
        `/api/transactions${q ? `?${q}` : ""}`
      );
      return res.transactions;
    },
  });

  const filtered = useMemo(
    () =>
      transactions.filter(
        (t) =>
          t.description.toLowerCase().includes(search.toLowerCase()) ||
          t.toName.toLowerCase().includes(search.toLowerCase()) ||
          t.fromName.toLowerCase().includes(search.toLowerCase())
      ),
    [transactions, search]
  );

  const clearDates = () => {
    setDateFrom("");
    setDateTo("");
  };

  if (isLoading) {
    return <TransactionsSkeleton />;
  }

  if (isError) {
    return <p className="text-destructive">Could not load transactions.</p>;
  }

  const hasFilters = Boolean(dateFrom || dateTo);
  const listEmpty = transactions.length === 0;
  const searchEmpty = filtered.length === 0 && !listEmpty;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Transaction History</h1>
        <p className="text-muted-foreground mt-1">All your recent transactions</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search transactions..."
          className="pl-9"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="from" className="text-xs text-muted-foreground">
            From
          </Label>
          <Input id="from" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="to" className="text-xs text-muted-foreground">
            To
          </Label>
          <Input id="to" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>
        {hasFilters && (
          <Button type="button" variant="outline" size="sm" onClick={clearDates} className="sm:mb-0.5">
            Clear dates
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {listEmpty && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
              <Inbox className="h-12 w-12 text-muted-foreground" />
              <p className="font-medium text-muted-foreground">No transactions yet</p>
              <p className="text-sm text-muted-foreground">Activity will show up here once you move money.</p>
            </CardContent>
          </Card>
        )}
        {!listEmpty && searchEmpty && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
              <Search className="h-10 w-10 text-muted-foreground" />
              <p className="font-medium text-muted-foreground">No matching transactions</p>
              <p className="text-sm text-muted-foreground">Try another search or adjust the date range.</p>
            </CardContent>
          </Card>
        )}
        {!listEmpty &&
          !searchEmpty &&
          filtered.map((txn) => (
            <Card key={txn.id} className="border-0 shadow-sm transition-shadow hover:shadow-md">
              <CardContent className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      txn.amount > 0 ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"
                    }`}
                  >
                    {txn.amount > 0 ? (
                      <ArrowDownLeft className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {txn.amount > 0 ? txn.fromName : txn.toName}
                    </p>
                    <p className="text-xs text-muted-foreground">{txn.description}</p>
                  </div>
                </div>
                <div className="ml-3 shrink-0 text-right">
                  <p
                    className={`text-sm font-semibold ${
                      txn.amount > 0 ? "text-accent" : "text-foreground"
                    }`}
                  >
                    {txn.amount > 0 ? "+" : "-"}${fmt(txn.amount).replace("$", "")}
                  </p>
                  <div className="flex items-center justify-end gap-2">
                    <Badge
                      variant={txn.status === "completed" ? "secondary" : "outline"}
                      className="h-4 text-[10px]"
                    >
                      {txn.status}
                    </Badge>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(txn.createdAt), "MMM d")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
};

export default Transactions;
