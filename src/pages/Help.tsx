import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail } from "lucide-react";

const faq = [
  {
    q: "How do transfers work?",
    a: "Transfers move money between your own accounts instantly. Enter the amount, pick source and destination, and confirm. Your balances update in real time.",
  },
  {
    q: "Where is my data stored?",
    a: "Your profile, accounts, and transactions are stored securely in the MySQL database configured for this application. Always use HTTPS in production.",
  },
  {
    q: "I forgot my password — what can I do?",
    a: "Password reset by email is not enabled in this demo. Contact your administrator or use the seeded demo account after running the database seed script.",
  },
  {
    q: "What do transaction statuses mean?",
    a: "Completed means the operation finished successfully. Pending is still processing. Failed means it did not go through — check your balance and try again if needed.",
  },
];

const Help = () => {
  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Help & FAQ</h1>
        <p className="text-muted-foreground mt-1">Quick answers about MyWallet</p>
      </div>

      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Frequently asked questions</CardTitle>
          <CardDescription>Expand a question to read the answer.</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {faq.map((item, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="text-left">{item.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Contact</CardTitle>
          <CardDescription>For production deployments, add your support email here.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail className="h-4 w-4 shrink-0" />
          <span>support@example.com (placeholder)</span>
        </CardContent>
      </Card>
    </div>
  );
};

export default Help;
