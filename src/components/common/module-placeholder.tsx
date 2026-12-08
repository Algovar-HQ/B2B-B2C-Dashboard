import { Layers } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/common/page-header";

interface ModulePlaceholderProps {
  title: string;
  description: string;
  endpoints: string[];
  roles: string[];
}

export function ModulePlaceholder({
  title,
  description,
  endpoints,
  roles,
}: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />

      <Card className="rounded-md">
        <CardHeader className="flex flex-row items-start justify-between space-y-0">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-base">
              <Layers className="size-4 text-primary" />
              Module Ready for Milestone Implementation
            </CardTitle>
            <CardDescription>
              Route shell and feature slice are wired to the shared design system
              and API client.
            </CardDescription>
          </div>
          <Badge variant="info" className="rounded-sm">
            Scaffolded
          </Badge>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-md border border-border bg-muted/40 p-3">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Target Backend Endpoints
            </p>
            <ul className="space-y-1 font-mono text-xs text-foreground">
              {endpoints.map((endpoint) => (
                <li key={endpoint}>{endpoint}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-2 rounded-md border border-border bg-muted/40 p-3">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Authorized Roles
            </p>
            <div className="flex flex-wrap gap-1.5">
              {roles.map((role) => (
                <Badge key={role} variant="secondary" className="rounded-sm">
                  {role}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
