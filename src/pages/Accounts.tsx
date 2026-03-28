import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Account } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Inbox, PiggyBank, TrendingUp, Wallet } from "lucide-react";

const iconMap = {
  checking: Wallet,
  savings: PiggyBank,
  investment: TrendingUp,
};

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

const Accounts = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["accounts"],
    queryFn: async () => {
      const res = await api<{ accounts: Account[] }>("/api/accounts");
      return res.accounts;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-8 max-w-3xl">
        <div className="space-y-2">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return <p className="text-destructive">Could not load accounts.</p>;
  }

  if (data.length === 0) {
    return (
      <div className="space-y-8 max-w-3xl">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Accounts</h1>
          <p className="text-muted-foreground mt-1">Manage your bank accounts</p>
        </div>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
            <Inbox className="h-12 w-12 text-muted-foreground" />
            <p className="font-medium text-muted-foreground">No accounts</p>
            <p className="text-sm text-muted-foreground">Your accounts will list here.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Accounts</h1>
        <p className="text-muted-foreground mt-1">Manage your bank accounts</p>
      </div>

      <div className="space-y-4">
        {data.map((acc) => {
          const Icon = iconMap[acc.type];
          return (
            <Card key={acc.id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="flex items-center gap-4 py-5">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{acc.name}</p>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {acc.type}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{acc.accountNumber}</p>
                </div>
                <p className="text-xl font-bold">{fmt(acc.balance)}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default Accounts;
