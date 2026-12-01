"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { apiClient } from "@/shared/lib/axios";

interface ImportJob {
  id: string;
  packageId: string;
  schemaVersion: string;
  state: string;
  acceptedRunsCount: number;
  rejectedFilesCount: number;
  warningsCount: number;
  createdAt: string;
}

export function ImportManager() {
  const [jobs, setJobs] = useState<ImportJob[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function loadJobs() {
    setIsLoading(true);
    apiClient
      .get<{ data: ImportJob[] }>("/imports")
      .then((res) => setJobs(res.data.data))
      .catch((err) => setError(err?.message || "Failed to load import jobs"))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    loadJobs();
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setIsUploading(true);
    setMessage(null);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("manifest", file);
      await apiClient.post("/imports", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage(`Package "${file.name}" uploaded and queued for processing.`);
      setFile(null);
      loadJobs();
    } catch (err: unknown) {
      const e = err as {
        message?: string;
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      const msg =
        e?.response?.data?.error?.message || e?.message || "Upload failed";
      setError(msg);
    } finally {
      setIsUploading(false);
    }
  }

  async function handleRetry(id: string) {
    await apiClient.post(`/imports/${id}/retry`);
    loadJobs();
  }

  function handleDownloadSample() {
    const sample = {
      schemaVersion: "1.0",
      packageId: `sample-campaign-${Date.now()}`,
      createdAt: new Date().toISOString(),
      source: {
        system: "example-exporter",
        toolVersion: "0.1.0",
        isSynthetic: true,
      },
      campaign: "campaign.json",
      runs: [
        {
          runId: `SYN-RUN-${Date.now().toString().slice(-4)}`,
          featureCode: "BSM",
          environment: "HIL",
          softwareBuild: "SW-2026.47.1",
          vehiclePlatform: "EVA2-Proto-04",
          sourceOutcome: "passed",
          metadata: "runs/SYN-RUN-0001/run.json",
          metrics: "runs/SYN-RUN-0001/metrics.json",
          events: "runs/SYN-RUN-0001/events.csv",
          signals: ["runs/SYN-RUN-0001/signals/signals.csv"],
          artifacts: ["runs/SYN-RUN-0001/artifacts/front_camera.mp4"],
        },
      ],
      checksums: [],
    };
    const blob = new Blob([JSON.stringify(sample, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample-manifest.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadSampleCsv() {
    const csv = [
      "runId,campaignId,featureCode,environment,softwareBuild,sourceOutcome",
      "SYN-RUN-CSV-001,CAMP-2026-01,BSM,HIL,SW-2026.47.1,passed",
      "SYN-RUN-CSV-002,CAMP-2026-01,CWA,SIL,SW-2026.47.1,failed",
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample-runs.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadSampleXlsx() {
    const rows = [
      {
        runId: "SYN-RUN-XLSX-001",
        campaignId: "CAMP-2026-01",
        featureCode: "BSM",
        environment: "HIL",
        softwareBuild: "SW-2026.47.1",
        sourceOutcome: "passed",
      },
      {
        runId: "SYN-RUN-XLSX-002",
        campaignId: "CAMP-2026-01",
        featureCode: "CWA",
        environment: "SIL",
        softwareBuild: "SW-2026.47.1",
        sourceOutcome: "failed",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Runs");
    XLSX.writeFile(wb, "sample-runs.xlsx");
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleUpload}
        className="flex flex-wrap items-end gap-3 rounded-lg border bg-card p-5"
      >
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            Package Manifest (JSON, CSV, or XLSX)
          </label>
          <Input
            type="file"
            accept=".json,.csv,.xlsx,.xls,application/json,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="w-72"
          />
        </div>
        <Button type="submit" disabled={!file || isUploading}>
          {isUploading ? "Uploading..." : "Upload Package"}
        </Button>
        <Select
          value=""
          onValueChange={(v) => {
            if (v === "json") handleDownloadSample();
            if (v === "csv") handleDownloadSampleCsv();
            if (v === "xlsx") handleDownloadSampleXlsx();
          }}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Download Sample Data" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="json">Sample JSON (.json)</SelectItem>
            <SelectItem value="csv">Sample CSV (.csv)</SelectItem>
            <SelectItem value="xlsx">Sample Excel (.xlsx)</SelectItem>
          </SelectContent>
        </Select>
      </form>

      {message && (
        <p className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-700 dark:text-emerald-300">
          {message}
        </p>
      )}
      {error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {isLoading ? (
        <div className="space-y-2 rounded-lg border p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          No import jobs yet. Upload a <code>manifest.json</code> above to
          ingest a validation package.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Package ID</th>
                <th className="px-4 py-3">Schema</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Accepted Runs</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td className="px-4 py-3 font-mono text-xs">
                    {job.packageId}
                  </td>
                  <td className="px-4 py-3">{job.schemaVersion}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-secondary px-2 py-0.5 text-xs">
                      {job.state}
                    </span>
                  </td>
                  <td className="px-4 py-3">{job.acceptedRunsCount}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {new Date(job.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {job.state === "ready" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => (window.location.href = "/runs")}
                        >
                          View Runs
                        </Button>
                      )}
                      {job.state === "uploaded" && (
                        <Button size="sm" variant="ghost" onClick={loadJobs}>
                          Refresh
                        </Button>
                      )}
                      {job.state === "failed" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRetry(job.id)}
                        >
                          Retry
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
