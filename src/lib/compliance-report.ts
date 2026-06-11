// Utilities for summarising and exporting compliance scan results.
//
// The compliance backend returns a report shaped roughly like:
//   { pages: [ { url, findings: [ { law, details, status, evidence_snippet } ] } ] }
// These helpers stay purely client-side: they derive an aggregate compliance
// score from that payload and turn it into downloadable artifacts (JSON / CSV)
// so users can archive or share an audit without any additional API calls.

export interface ComplianceFinding {
  law?: string;
  details?: string;
  status?: string;
  evidence_snippet?: string;
  [key: string]: unknown;
}

export interface CompliancePage {
  url?: string;
  findings?: ComplianceFinding[];
  [key: string]: unknown;
}

export interface ComplianceResults {
  pages?: CompliancePage[];
  [key: string]: unknown;
}

export interface ComplianceSummary {
  /** Total number of findings across every scanned page. */
  total: number;
  /** Findings whose status is a pass. */
  passed: number;
  /** Findings that are not a pass (violations / warnings). */
  failed: number;
  /** Number of pages that were scanned. */
  pageCount: number;
  /** Whole-number pass rate, 0-100. Zero findings => 100 (nothing to fail). */
  score: number;
  /** Coarse risk band derived from the score, handy for badges/styling. */
  rating: "excellent" | "good" | "fair" | "poor";
}

/** A finding counts as passing when its status is exactly "pass" (case-insensitive). */
function isPass(finding: ComplianceFinding): boolean {
  return String(finding.status ?? "").trim().toLowerCase() === "pass";
}

/**
 * Reduce a raw scan report into headline numbers. Guards against missing
 * `pages`/`findings` so it is safe to call on partial or malformed payloads.
 */
export function summarizeResults(results: ComplianceResults | null | undefined): ComplianceSummary {
  const pages = Array.isArray(results?.pages) ? results!.pages : [];
  let passed = 0;
  let failed = 0;

  for (const page of pages) {
    const findings = Array.isArray(page?.findings) ? page.findings : [];
    for (const finding of findings) {
      if (isPass(finding)) passed += 1;
      else failed += 1;
    }
  }

  const total = passed + failed;
  const score = total === 0 ? 100 : Math.round((passed / total) * 100);

  let rating: ComplianceSummary["rating"];
  if (score >= 90) rating = "excellent";
  else if (score >= 75) rating = "good";
  else if (score >= 50) rating = "fair";
  else rating = "poor";

  return { total, passed, failed, pageCount: pages.length, score, rating };
}

/** Escape a single CSV field per RFC 4180 (wrap in quotes, double embedded quotes). */
function csvField(value: unknown): string {
  const str = value == null ? "" : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Flatten the report into a CSV string with one row per finding. Suitable for
 * opening in a spreadsheet or attaching to an audit ticket.
 */
export function resultsToCsv(results: ComplianceResults | null | undefined): string {
  const header = ["URL", "Law", "Status", "Details", "Evidence"];
  const rows: string[] = [header.map(csvField).join(",")];
  const pages = Array.isArray(results?.pages) ? results!.pages : [];

  for (const page of pages) {
    const findings = Array.isArray(page?.findings) ? page.findings : [];
    for (const finding of findings) {
      rows.push(
        [
          page?.url,
          finding.law,
          finding.status,
          finding.details,
          finding.evidence_snippet,
        ]
          .map(csvField)
          .join(","),
      );
    }
  }

  return rows.join("\r\n");
}

/**
 * Trigger a client-side file download for arbitrary text content. Uses an
 * object URL and a transient anchor, then revokes the URL to avoid leaks.
 * No-ops outside the browser (e.g. during SSR/tests).
 */
export function downloadTextFile(filename: string, content: string, mimeType = "text/plain"): void {
  if (typeof document === "undefined" || typeof URL?.createObjectURL !== "function") return;

  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(href);
}

/** Build a safe, timestamped file stem from a primary URL (e.g. "example.com-2026-05-30"). */
export function buildReportFilename(primaryUrl: string | undefined, extension: string): string {
  const host = String(primaryUrl ?? "compliance-report")
    .replace(/^https?:\/\//, "")
    .replace(/[^a-z0-9.-]/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "compliance-report";
  const date = new Date().toISOString().slice(0, 10);
  return `${host}-compliance-${date}.${extension}`;
}
