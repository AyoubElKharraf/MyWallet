import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { DashboardData } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowDownLeft, ArrowUpRight, Inbox, TrendingUp } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format } from "date-fns";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

function DashboardSkeleton() {
  return (
    <div className="space-y-8 max-w-5xl">
      <div className="space-y-2">
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-56 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[7.25rem] rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-72 rounded-xl" />
      <div className="space-y-3">
        <Skeleton className="h-6 w-40" />
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-[4.5rem] rounded-lg" />
        ))}
      </div>
    </div>
  );
}

const Dashboard = () => {
  const { user } = useAuth();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api<DashboardData>("/api/dashboard"),
  });

  if (isLoading || !data) {
    return <DashboardSkeleton />;
  }

  if (isError) {
    return <p className="text-destructive">Could not load dashboard.</p>;
  }

  const { accounts, recentTransactions, balanceHistory, totalBalance } = data;
  const chartData = balanceHistory.length
    ? balanceHistory
    : [{ date: "—", balance: totalBalance }];

  const noAccounts = accounts.length === 0;

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          Good morning, {user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-muted-foreground mt-1">Here's your financial overview</p>
      </div>

      {noAccounts ? (
        <Card className="border-dashed border-2">
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Inbox className="h-12 w-12 text-muted-foreground" />
            <p className="font-medium">No accounts yet</p>
            <p className="text-sm text-muted-foreground max-w-sm">
              When you have accounts, balances and activity will show here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {accounts.map((acc) => (
              <Card key={acc.id} className="border-0 shadow-md transition-shadow hover:shadow-lg">
                <CardContent className="pb-4 pt-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{acc.name}</p>
                  <p className="mt-1 text-2xl font-bold">{fmt(acc.balance)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{acc.accountNumber}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-0 shadow-md">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Balance</p>
                  <CardTitle className="text-3xl">{fmt(totalBalance)}</CardTitle>
                </div>
                <div className="flex items-center gap-1 text-sm font-medium text-accent">
                  <TrendingUp className="h-4 w-4" />
                  +12.4%
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "13px",
                    }}
                    formatter={(v: number) => [fmt(v), "Balance"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="balance"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fill="url(#balGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </>
      )}

      <div>
        <h2 className="mb-4 text-lg font-semibold">Recent Activity</h2>
        <div className="space-y-2">
          {recentTransactions.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
                <Inbox className="h-10 w-10 text-muted-foreground" />
                <p className="text-sm font-medium text-muted-foreground">No transactions yet</p>
                <p className="text-xs text-muted-foreground">Transfers and payments will appear here.</p>
              </CardContent>
            </Card>
          ) : (
            recentTransactions.map((txn) => (
              <Card key={txn.id} className="border-0 shadow-sm transition-shadow hover:shadow-md">
                <CardContent className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full ${
                        txn.amount > 0 ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {txn.amount > 0 ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {txn.amount > 0 ? txn.fromName : txn.toName}
                      </p>
                      <p className="text-xs text-muted-foreground">{txn.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-semibold ${
                        txn.amount > 0 ? "text-accent" : "text-foreground"
                      }`}
                    >
                      {txn.amount > 0 ? "+" : ""}
                      {fmt(txn.amount)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(txn.createdAt), "MMM d")}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
