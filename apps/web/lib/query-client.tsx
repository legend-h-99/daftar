"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, useEffect, useState, type ReactNode } from "react";

import { BUSINESS_DATA_CHANGED } from "./data-events";

// Keep the provider compatible when the workspace resolves more than one
// @types/react version during the Cloudflare build.
const CompatibleQueryClientProvider: any = QueryClientProvider;

export function QueryProvider({ children }: { children: ReactNode }): any {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,      // 30 ثانية قبل إعادة الطلب
            gcTime: 5 * 60_000,     // 5 دقائق في الكاش
            retry: 1,
            refetchOnWindowFocus: true,
          },
        },
      }),
  );
  useEffect(() => {
    const refresh = () => { void client.invalidateQueries({ queryKey: ["month-resource"] }); };
    window.addEventListener(BUSINESS_DATA_CHANGED, refresh);
    return () => window.removeEventListener(BUSINESS_DATA_CHANGED, refresh);
  }, [client]);

  return createElement(CompatibleQueryClientProvider, { client }, children) as unknown as ReactNode;
}
