"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Subscription {
  name: string;
  amount: number;
  frequency: string;
  annualCost: number;
  category: string;
  flags: string[];
}

interface CutItem {
  name: string;
  reason: string;
  saving: number;
}

interface AuditResult {
  subscriptions: Subscription[];
  totalMonthly: number;
  totalAnnual: number;
  cutList: CutItem[];
  potentialSavings: number;
}

const SAMPLE_STATEMENT = `Chase Bank - Account Statement
Period: May 1 - May 31, 2026

05/01  NETFLIX.COM          -$15.49
05/01  SPOTIFY USA          -$10.99
05/03  AMAZON PRIME         -$14.99
05/05  PELOTON*MEMBERSHIP   -$44.00
05/05  PLANET FITNESS       -$24.99
05/06  CLASSPASS            -$49.00
05/07  ADOBE SYSTEMS        -$54.99
05/08  NOTION.SO            -$16.00
05/10  DROPBOX              -$11.99
05/10  LINKEDIN PREMIUM     -$39.99
05/12  HULU                 -$17.99
05/12  DUOLINGO PLUS        -$6.99
05/14  NYTIMES.COM          -$17.00
05/15  GRAMMARLY            -$12.00
05/15  ZOOM.US              -$15.99
05/17  HEADSPACE APP        -$12.99
05/18  APPLE ICLOUD+        -$2.99
05/20  HBO MAX              -$15.99
05/22  CALM APP             -$14.99
05/23  EXPENSIFY            -$9.00
05/25  1PASSWORD            -$2.99
05/25  LASTPASS             -$3.00
05/26  CRUNCHYROLL          -$7.99
05/28  MASTERCLASS          -$10.00
05/30  CANVA PRO            -$12.99`;

const CATEGORY_COLORS: Record<string, string> = {
  Entertainment: "bg-purple-100 text-purple-700",
  Fitness: "bg-green-100 text-green-700",
  Software: "bg-blue-100 text-blue-700",
  Food: "bg-orange-100 text-orange-700",
  Finance: "bg-yellow-100 text-yellow-700",
  Productivity: "bg-indigo-100 text-indigo-700",
  Other: "bg-gray-100 text-gray-700",
};

const FLAG_CONFIG: Record<string, { label: string; color: string }> = {
  expensive: { label: ">$50/mo", color: "bg-red-100 text-red-700" },
  duplicate: { label: "Possible duplicate", color: "bg-orange-100 text-orange-700" },
  forgotten: { label: "Easily forgotten", color: "bg-yellow-100 text-yellow-700" },
};

function fmt(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
}

export default function SubscriptionAudit() {
  const [statement, setStatement] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!statement.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statement }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-2">
          <span className="text-lg font-semibold text-gray-900">Subscription Audit</span>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Subscription Audit</h1>
          <p className="text-gray-500 mt-1">Find every recurring charge in your bank statement — and which ones to cut.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Card>
            <CardContent className="pt-6 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">Bank statement</label>
                <button
                  type="button"
                  onClick={() => setStatement(SAMPLE_STATEMENT)}
                  className="text-xs text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full transition-colors border border-gray-200"
                >
                  Load sample statement
                </button>
              </div>
              <textarea
                className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400 resize-none font-mono"
                rows={10}
                placeholder={"Paste your bank statement here — any format works (PDF text, CSV, copied from your bank website)"}
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
              />
              <div className="flex justify-end">
                <Button type="submit" disabled={loading || !statement.trim()}>
                  {loading ? "Scanning..." : "Find my subscriptions"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-4 mt-6 text-sm">{error}</div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-16 text-gray-400 text-sm mt-6">
            Scanning for recurring charges...
          </div>
        )}

        {result && (
          <div className="mt-8 space-y-6">
            {/* Summary */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-wrap gap-6">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Subscriptions found</p>
                <p className="text-3xl font-bold text-gray-900">{result.subscriptions.length}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Monthly cost</p>
                <p className="text-3xl font-bold text-gray-900">{fmt(result.totalMonthly)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Annual cost</p>
                <p className="text-3xl font-bold text-gray-900">{fmt(result.totalAnnual)}</p>
              </div>
              {result.potentialSavings > 0 && (
                <div className="ml-auto">
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Potential savings</p>
                  <p className="text-3xl font-bold text-green-600">{fmt(result.potentialSavings)}/yr</p>
                </div>
              )}
            </div>

            {/* Subscription list */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base text-gray-700">All subscriptions</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-gray-100">
                  {result.subscriptions.map((sub, i) => (
                    <div key={i} className="flex items-center justify-between px-6 py-3 gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-gray-900">{sub.name}</span>
                          <Badge className={`text-xs ${CATEGORY_COLORS[sub.category] ?? CATEGORY_COLORS.Other}`}>
                            {sub.category}
                          </Badge>
                          {sub.flags.map((flag) => (
                            <Badge key={flag} className={`text-xs ${FLAG_CONFIG[flag]?.color ?? "bg-gray-100 text-gray-700"}`}>
                              {FLAG_CONFIG[flag]?.label ?? flag}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{sub.frequency} · {fmt(sub.annualCost)}/yr</p>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 shrink-0">{fmt(sub.amount)}/mo</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Cut list */}
            {result.cutList.length > 0 && (
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="text-base text-gray-700">Cut list — top recommendations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {result.cutList.map((item, i) => (
                    <div key={i} className="flex items-start justify-between gap-4 bg-red-50 rounded-lg px-4 py-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{item.name}</p>
                        <p className="text-xs text-gray-600 mt-0.5">{item.reason}</p>
                      </div>
                      <p className="text-sm font-semibold text-red-700 shrink-0">−{fmt(item.saving)}/mo</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
