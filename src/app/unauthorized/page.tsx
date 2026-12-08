import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
      <Card className="w-full max-w-md rounded-md">
        <CardHeader className="space-y-2">
          <div className="flex size-10 items-center justify-center rounded-md bg-destructive/10 text-destructive">
            <ShieldAlert className="size-5" />
          </div>
          <CardTitle>Access Restricted</CardTitle>
          <CardDescription>
            Your account does not have the required role or permission to view
            this portal section.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Button asChild className="rounded-md">
            <Link href="/">Return Home</Link>
          </Button>
          <Button variant="outline" asChild className="rounded-md">
            <Link href="/login">Switch Account</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
