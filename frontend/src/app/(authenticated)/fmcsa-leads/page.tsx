"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";

type Prospect = {
  id?: string;
  dot_number: string;
  legal_name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip_code: string;
  power_units: number;
  truck_units: number;
  total_drivers: number;
  cargo: string;
  source_status: string;
  qualification_status: string;
};

type SearchResponse = {
  count: number;
  source: string;
  leads: Prospect[];
};

type ImportResponse = {
  matched: number;
  created: number;
  updated: number;
  qualification_status: string;
};

export default function FmcsaLeadsPage() {
  const [stateCode, setStateCode] = useState("TX");
  const [minUnits, setMinUnits] = useState("1");
  const [limit, setLimit] = useState("100");
  const [activeOnly, setActiveOnly] = useState(true);
  const [results, setResults] = useState<Prospect[]>([]);
  const [saved, setSaved] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [searched, setSearched] = useState(false);

  async function loadSaved() {
    try {
      setSaved(await apiClient<Prospect[]>("/api/fmcsa/leads"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load saved prospects");
    }
  }

  useEffect(() => {
    loadSaved();
  }, []);

  function searchPayload() {
    return {
      states: stateCode.split(",").map((value) => value.trim().toUpperCase()).filter(Boolean),
      min_power_units: Number(minUnits),
      active_only: activeOnly,
      limit: Number(limit),
    };
  }

  async function search() {
    setLoading(true);
    try {
      const response = await apiClient<SearchResponse>("/api/fmcsa/leads/search", {
        method: "POST",
        body: JSON.stringify(searchPayload()),
      });
      setResults(response.leads);
      setSearched(true);
      toast.success(`Found ${response.count} matching FMCSA prospects`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "FMCSA search failed");
    } finally {
      setLoading(false);
    }
  }

  async function importResults() {
    setImporting(true);
    try {
      const response = await apiClient<ImportResponse>("/api/fmcsa/leads/import", {
        method: "POST",
        body: JSON.stringify(searchPayload()),
      });
      toast.success(`Saved ${response.created} new prospects; refreshed ${response.updated}`);
      await loadSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not import prospects");
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">LEAD DISCOVERY</p>
        <h1 className="text-3xl font-bold tracking-tight">FMCSA carrier prospects</h1>
        <p className="mt-2 text-muted-foreground">
          Find motor carriers from the public FMCSA census and save prospects to your Carrgo workspace.
        </p>
      </div>

      <div className="rounded-lg border bg-muted/30 p-4 text-sm">
        <strong>Important:</strong> FMCSA census matches are prospect records, not compliance approvals.
        Authority, insurance, and operating eligibility must be independently verified before dispatch.
      </div>

      <section className="rounded-xl border p-5 space-y-4">
        <h2 className="text-lg font-semibold">Search public carrier records</h2>
        <div className="grid gap-4 md:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="states">State codes</Label>
            <Input id="states" value={stateCode} onChange={(e) => setStateCode(e.target.value)} placeholder="TX or TX,OK,LA" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="units">Minimum power units</Label>
            <Input id="units" type="number" min="0" value={minUnits} onChange={(e) => setMinUnits(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="limit">Maximum results (1–500)</Label>
            <Input id="limit" type="number" min="1" max="500" value={limit} onChange={(e) => setLimit(e.target.value)} />
          </div>
          <div className="flex items-end gap-2 pb-2">
            <input id="activeOnly" type="checkbox" checked={activeOnly} onChange={(e) => setActiveOnly(e.target.checked)} className="h-4 w-4" />
            <Label htmlFor="activeOnly">Active census records only</Label>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={search} disabled={loading || !stateCode.trim()}>
            {loading ? "Searching FMCSA…" : "Search carriers"}
          </Button>
          <Button variant="outline" onClick={importResults} disabled={importing || results.length === 0}>
            {importing ? "Saving prospects…" : "Save search results"}
          </Button>
        </div>
        {searched && <p className="text-sm text-muted-foreground">{results.length} results in the latest search.</p>}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Search results</h2>
          <Badge variant="outline">{results.length} found</Badge>
        </div>
        {results.length === 0 ? (
          <p className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
            Search FMCSA to preview matching carriers here.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader><TableRow>
                <TableHead>Company</TableHead><TableHead>DOT</TableHead><TableHead>Location</TableHead>
                <TableHead>Phone</TableHead><TableHead>Power units</TableHead><TableHead>Status</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {results.map((lead) => <TableRow key={lead.dot_number}>
                  <TableCell className="font-medium">{lead.legal_name || "Unnamed carrier"}</TableCell>
                  <TableCell>{lead.dot_number}</TableCell>
                  <TableCell>{[lead.city, lead.state, lead.zip_code].filter(Boolean).join(", ")}</TableCell>
                  <TableCell>{lead.phone || "Not listed"}</TableCell>
                  <TableCell>{lead.power_units}</TableCell>
                  <TableCell><Badge variant="outline">Unverified</Badge></TableCell>
                </TableRow>)}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Saved prospects</h2>
          <Badge variant="secondary">{saved.length} saved</Badge>
        </div>
        {saved.length === 0 ? (
          <p className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
            No saved FMCSA prospects yet. Run a search and save the results.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader><TableRow>
                <TableHead>Company</TableHead><TableHead>DOT</TableHead><TableHead>Location</TableHead>
                <TableHead>Phone</TableHead><TableHead>Fleet</TableHead><TableHead>Qualification</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {saved.map((lead) => <TableRow key={lead.id || lead.dot_number}>
                  <TableCell className="font-medium">{lead.legal_name || "Unnamed carrier"}</TableCell>
                  <TableCell>{lead.dot_number}</TableCell>
                  <TableCell>{[lead.city, lead.state].filter(Boolean).join(", ")}</TableCell>
                  <TableCell>{lead.phone || "Not listed"}</TableCell>
                  <TableCell>{lead.power_units} power / {lead.truck_units} trucks</TableCell>
                  <TableCell><Badge variant="outline">Unverified</Badge></TableCell>
                </TableRow>)}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}
