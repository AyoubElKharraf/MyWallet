import { Link, Outlet, Navigate } from "react-router-dom";
import { HelpCircle, Loader2, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AppSidebar } from "./AppSidebar";
import { MobileNav } from "./MobileNav";
import { ThemeToggle } from "@/components/theme-toggle";

export const AppLayout = () => {
  const { isAuthenticated, ready } = useAuth();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen bg-background flex-col md:flex-row">
      <AppSidebar />
      <div className="flex flex-1 flex-col min-w-0 min-h-0">
        <header className="md:hidden flex items-center justify-between gap-3 px-4 py-3 border-b border-border bg-card/80 backdrop-blur-sm shrink-0">
          <span className="font-semibold font-['Space_Grotesk'] tracking-tight">MyWallet</span>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Link
              to="/help"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:text-foreground"
              aria-label="Help"
            >
              <HelpCircle className="h-4 w-4" />
            </Link>
            <Link
              to="/profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:text-foreground"
              aria-label="Profile"
            >
              <User className="h-4 w-4" />
            </Link>
          </div>
        </header>
        <main className="flex-1 overflow-auto px-4 py-5 sm:px-6 md:px-8 md:py-8 lg:px-10 pb-24 md:pb-10">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
};
