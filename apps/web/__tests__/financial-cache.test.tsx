import React, { useState } from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-client";
import { useMonthResource } from "@/lib/use-month-resource";
import { apiGet, apiPatch } from "@/lib/api";

const load = (month: string) => apiGet<{ cash: number }>(`/dashboard/summary?month=${month}`);
function Summary() {
  const { data } = useMonthResource({ load, errorMessage: String, staleMs: 60_000 });
  return <p>Cash: {data?.cash ?? "loading"}</p>;
}
function Flow() {
  const [show, setShow] = useState(true);
  return <><button onClick={() => setShow(!show)}>Navigate</button>
    <button onClick={() => apiPatch("/invoices/test/status", { status: "PAID" })}>Pay</button>
    {show && <Summary />}</>;
}
afterEach(() => vi.unstubAllGlobals());
it("refreshes a still-fresh inactive financial summary after recording payment", async () => {
  let cash = 10;
  vi.stubGlobal("fetch", vi.fn(async (_url, options) => {
    if (options.method === "PATCH") { cash = 30; return new Response('{"status":"PAID"}'); }
    return new Response(JSON.stringify({ cash }));
  }));
  render(<QueryProvider><Flow /></QueryProvider>);
  await screen.findByText("Cash: 10");
  fireEvent.click(screen.getByText("Navigate"));
  fireEvent.click(screen.getByText("Pay"));
  await waitFor(() => expect(cash).toBe(30));
  // Let the successful mutation invalidate the inactive cached month.
  await waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalledTimes(2));
  fireEvent.click(screen.getByText("Navigate"));
  await screen.findByText("Cash: 30");
});
