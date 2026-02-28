"use client";

import { useEffect, useState } from "react";
import type { LicenseUsageRecord } from "@/lib/orb";

interface LeaderboardResponse {
  data?: LicenseUsageRecord[];
  error?: string;
}

const MEDAL: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

const ROW_HIGHLIGHT: Record<number, string> = {
  1: "bg-yellow-50 border-yellow-200",
  2: "bg-gray-50 border-gray-200",
  3: "bg-orange-50 border-orange-200",
};

function UtilizationBar({ pct }: { pct: number }) {
  const clamped = Math.min(100, Math.max(0, pct));
  const color =
    clamped >= 90
      ? "bg-red-500"
      : clamped >= 70
      ? "bg-yellow-500"
      : "bg-green-500";

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden min-w-[60px]">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="text-sm font-mono w-12 text-right text-gray-700">
        {clamped.toFixed(1)}%
      </span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const isActive = status === "active";
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
        isActive
          ? "bg-green-100 text-green-800"
          : "bg-gray-100 text-gray-500"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isActive ? "bg-green-500" : "bg-gray-400"
        }`}
      />
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

export default function LeaderboardPage() {
  const [records, setRecords] = useState<LicenseUsageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/leaderboard");
      const json: LeaderboardResponse = await res.json();
      if (!res.ok || json.error) {
        throw new Error(json.error ?? `HTTP ${res.status}`);
      }
      setRecords(json.data ?? []);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leaderboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 px-4 py-10">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            AI Adoption Leaderboard
          </h1>
          <p className="mt-2 text-slate-400 text-sm">
            Data from current billing period
            {lastUpdated && (
              <>
                {" · "}Last updated{" "}
                {lastUpdated.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </>
            )}
          </p>
          <button
            onClick={fetchData}
            disabled={loading}
            className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm transition-colors disabled:opacity-50"
          >
            <svg
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>

        {/* Loading skeleton */}
        {loading && records.length === 0 && (
          <div className="rounded-2xl overflow-hidden shadow-xl bg-white">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 px-6 py-4 border-b border-gray-100 last:border-0 animate-pulse"
              >
                <div className="w-8 h-4 bg-gray-200 rounded" />
                <div className="flex-1 h-4 bg-gray-200 rounded" />
                <div className="w-20 h-4 bg-gray-200 rounded" />
                <div className="w-20 h-4 bg-gray-200 rounded" />
                <div className="w-24 h-4 bg-gray-200 rounded" />
                <div className="w-16 h-4 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-8 text-center">
            <p className="text-red-700 font-medium">Failed to load leaderboard</p>
            <p className="text-red-500 text-sm mt-1">{error}</p>
            <button
              onClick={fetchData}
              className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && records.length === 0 && (
          <div className="rounded-2xl bg-white p-12 text-center text-gray-500">
            No license usage data found.
          </div>
        )}

        {/* Leaderboard table */}
        {records.length > 0 && (
          <div className="rounded-2xl overflow-hidden shadow-xl bg-white">
            {/* Top 3 podium cards */}
            <div className="hidden sm:grid grid-cols-3 gap-px bg-gray-100 border-b border-gray-200">
              {records.slice(0, Math.min(3, records.length)).map((r) => {
                const pct =
                  r.allocatedCredits > 0
                    ? (r.consumedCredits / r.allocatedCredits) * 100
                    : 0;
                return (
                  <div
                    key={r.rank}
                    className={`px-6 py-5 ${
                      r.rank === 1
                        ? "bg-yellow-50"
                        : r.rank === 2
                        ? "bg-gray-50"
                        : "bg-orange-50"
                    }`}
                  >
                    <div className="text-2xl mb-1">{MEDAL[r.rank]}</div>
                    <div className="font-semibold text-gray-900 truncate text-sm">
                      {r.externalLicenseId}
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mt-1">
                      {formatNumber(r.consumedCredits)}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {r.pricingUnit ? `${r.pricingUnit} used` : "credits used"}
                    </div>
                    <div className="mt-3">
                      <UtilizationBar pct={pct} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Full table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-14">
                      Rank
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                      Credits Used
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap hidden sm:table-cell">
                      Allocated
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap hidden md:table-cell min-w-[160px]">
                      % Utilized
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {records.map((r) => {
                    const pct =
                      r.allocatedCredits > 0
                        ? (r.consumedCredits / r.allocatedCredits) * 100
                        : 0;
                    const highlight = ROW_HIGHLIGHT[r.rank] ?? "bg-white";

                    return (
                      <tr
                        key={r.externalLicenseId}
                        className={`${highlight} hover:brightness-95 transition-all border-l-4 ${
                          r.rank === 1
                            ? "border-l-yellow-400"
                            : r.rank === 2
                            ? "border-l-gray-400"
                            : r.rank === 3
                            ? "border-l-orange-400"
                            : "border-l-transparent"
                        }`}
                      >
                        {/* Rank */}
                        <td className="px-4 py-3 font-mono text-gray-600 whitespace-nowrap">
                          {MEDAL[r.rank] ? (
                            <span className="text-base">{MEDAL[r.rank]}</span>
                          ) : (
                            <span className="text-gray-400">#{r.rank}</span>
                          )}
                        </td>

                        {/* User */}
                        <td className="px-4 py-3">
                          <span className="font-medium text-gray-900 truncate block max-w-[180px] sm:max-w-xs">
                            {r.externalLicenseId}
                          </span>
                          {/* Mobile: show status inline */}
                          <span className="sm:hidden mt-1 block">
                            <StatusBadge status={r.status} />
                          </span>
                        </td>

                        {/* Credits Used */}
                        <td className="px-4 py-3 text-right font-mono font-semibold text-gray-900 whitespace-nowrap">
                          {formatNumber(r.consumedCredits)}
                          {r.pricingUnit && (
                            <span className="text-xs text-gray-400 font-normal ml-1">
                              {r.pricingUnit}
                            </span>
                          )}
                        </td>

                        {/* Allocated */}
                        <td className="px-4 py-3 text-right font-mono text-gray-600 whitespace-nowrap hidden sm:table-cell">
                          {r.allocatedCredits > 0
                            ? formatNumber(r.allocatedCredits)
                            : "—"}
                        </td>

                        {/* % Utilized */}
                        <td className="px-4 py-3 hidden md:table-cell">
                          {r.allocatedCredits > 0 ? (
                            <UtilizationBar pct={pct} />
                          ) : (
                            <span className="text-gray-400 text-xs">No allocation</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3 text-center hidden sm:table-cell">
                          <StatusBadge status={r.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-400 flex items-center justify-between">
              <span>{records.length} users</span>
              <span>Live data · No caching</span>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
