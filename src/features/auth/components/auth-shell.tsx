"use client";

import * as React from "react";

interface AuthShellProps {
  title: string;
  description: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function AuthShell({
  title,
  description,
  footer,
  children,
}: AuthShellProps) {
  return (
    <div className="w-full max-w-[420px] rounded-md border border-border bg-card p-6 sm:p-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="mt-5">{children}</div>

      {footer ? (
        <div className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
