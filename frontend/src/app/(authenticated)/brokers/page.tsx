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

type DatStatus = {
  status: string;
  api_access_approved: boolean;
  service_account_configured: boolean;
  user_identity_configured: boolean;
  live_api_enabled: boolean;
  missing_requirements: string[];
  notice: string;
};

type UberFreightStatus = {
  status: string;
  api_access_approved: boolean;
  client_credentials_configured: boolean;
  live_api_enabled: boolean;
  missing_requirements: string[];
  notice: string;
};

type SourcesResponse = {
  items: BrokerSource[];
  live_connections_enabled: boolean;
  notice: string;
};

export default function BrokersPage() {
  const [data, setData] = useState<SourcesResponse | null>(null);
  const [datStatus, setDatStatus] = useState<DatStatus | null>(null);
  const [uberStatus, setUberStatus] = useState<UberFreightStatus | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiClient<SourcesResponse>("/api/brokers/sources")
      .then(setData)
      .catch((err: Error) => setError(err.message));
    apiClient<DatStatus>("/api/brokers/dat/status")
      .then(setDatStatus)
      .catch((err: Error) => setError(err.message));
    apiClient<UberFreightStatus>("/api/brokers/uber-freight/status")
      .then(setUberStatus)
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

      <section className="rounded-xl border p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold">DAT One connection setup</h2>
            <p className="text-sm text-muted-foreground">First integration target</p>
          </div>
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
            {datStatus?.status === "credentials_configured" ? "Credentials configured — not tested" : "Setup required"}
          </span>
        </div>
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          <li>Create or sign in to your DAT Developer Portal account.</li>
          <li>Request DAT API access for Carrgo through DAT Developer Support.</li>
          <li>Ask DAT to provision a service account and confirm your user has a Connexion seat and Load Board seat.</li>
          <li>After DAT provides approved credentials and integration documentation, add the secrets to the backend hosting environment only.</li>
        </ol>
        <div className="flex flex-wrap gap-4 text-sm">
          <a className="underline underline-offset-4" href="https://developer.dat.com/_/login" target="_blank" rel="noreferrer">DAT Developer Portal</a>
          <a className="underline underline-offset-4" href="mailto:developersupport@dat.com">Email DAT Developer Support</a>
          <a className="underline underline-offset-4" href="https://one.support.dat.com/9-troubleshooting-2734b01a/service-accounts-and-restful-api-faq-7c689bc5" target="_blank" rel="noreferrer">DAT service-account requirements</a>
        </div>
        {datStatus && (
          <div className="rounded-lg bg-muted/40 p-3 text-sm space-y-2">
            <p>{datStatus.notice}</p>
            {datStatus.missing_requirements.length > 0 && (
              <ul className="list-disc pl-5">{datStatus.missing_requirements.map((item) => <li key={item}>{item}</li>)}</ul>
            )}
          </div>
        )}
      </section>

      <section className="rounded-xl border p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold">Uber Freight connection setup</h2>
            <p className="text-sm text-muted-foreground">Second integration target</p>
          </div>
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
            {uberStatus?.status === "credentials_configured" ? "Credentials configured — not tested" : "Setup required"}
          </span>
        </div>
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          <li>Create or sign in to an account in the official Uber Freight Developer Portal.</li>
          <li>Register Carrgo and specify the APIs needed: Quotes, Shipments, Tracking/Visibility, and/or Documents.</li>
          <li>Contact Uber Freight API Support and request organization setup, API approval, and test access.</li>
          <li>Only after Uber Freight provisions the integration, place credentials in the backend hosting environment.</li>
        </ol>
        <div className="flex flex-wrap gap-4 text-sm">
          <a className="underline underline-offset-4" href="https://developer.uberfreight.com/get-started" target="_blank" rel="noreferrer">Uber Freight Developer Portal</a>
          <a className="underline underline-offset-4" href="mailto:ufapisupport@uberfreight.com">Email Uber Freight API Support</a>
          <a className="underline underline-offset-4" href="https://github.com/api-evangelist/uber-freight" target="_blank" rel="noreferrer">API Evangelist profile (third-party)</a>
        </div>
        {uberStatus && (
          <div className="rounded-lg bg-muted/40 p-3 text-sm space-y-2">
            <p>{uberStatus.notice}</p>
            {uberStatus.missing_requirements.length > 0 && (
              <ul className="list-disc pl-5">{uberStatus.missing_requirements.map((item) => <li key={item}>{item}</li>)}</ul>
            )}
          </div>
        )}
      </section>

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
