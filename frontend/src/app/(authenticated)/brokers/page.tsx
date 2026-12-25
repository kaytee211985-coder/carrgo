"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";

type BrokerSource = {
  id: string;
  name: string;
  category: string;
  access_mode: string;
  connection_status: string;
  setup_requirement: string;
  notes: string;
};

type SourcesResponse = {
  items: BrokerSource[];
  live_connections_enabled: boolean;
  notice: string;
};

export default function BrokersPage() {
  const [data, setData] = useState<SourcesResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiClient<SourcesResponse>("/api/brokers/sources")
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">INTEGRATIONS</p>
        <h1 className="text-3xl font-bold tracking-tight">Broker & load sources</h1>
        <p className="mt-2 text-muted-foreground">
          Choose the freight networks and brokerage accounts Carrgo should support.
        </p>
      </div>

      <div className="rounded-lg border bg-muted/30 p-4 text-sm">
        <strong>Connection status:</strong> This is the provider catalog. No broker
        accounts are connected yet. Live integrations require provider-approved
        credentials and access.
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-300 p-4 text-sm text-red-700">
          Could not load broker sources: {error}
        </div>
      )}

      {!data && !error && <p className="text-sm text-muted-foreground">Loading sources…</p>}

      {data && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {data.items.map((source) => (
              <section key={source.id} className="rounded-xl border p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">{source.name}</h2>
                    <p className="text-sm text-muted-foreground">{source.category}</p>
                  </div>
                  <span className={
                    source.connection_status === "available"
                      ? "rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800"
                      : "rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                  }>
                    {source.connection_status === "available" ? "Available" : "Not connected"}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Access method</p>
                  <p className="text-sm">{source.access_mode}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">What is required</p>
                  <p className="text-sm">{source.setup_requirement}</p>
                </div>
                <p className="text-sm text-muted-foreground">{source.notes}</p>
              </section>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{data.notice}</p>
        </>
      )}
    </div>
  );
}
