"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProgressStepper } from "@/components/intake/ProgressStepper";
import { emitMatcherEvent, isEmbedModeFromWindow } from "@/lib/embed/events";

const STEPS = ["Condition", "About you", "Clinical details", "Location"];

interface FormData {
  condition: string;
  stage: string;
  age: string;
  sex: string;
  pregnant: string; // "", "yes", "no"
  biomarkers: string;
  prior_treatments: string;
  ecog: string;
  zip: string;
  travel_radius_miles: string;
}

const EMPTY: FormData = {
  condition: "",
  stage: "",
  age: "",
  sex: "",
  pregnant: "",
  biomarkers: "",
  prior_treatments: "",
  ecog: "",
  zip: "",
  travel_radius_miles: "",
};

export default function MatchPage() {
  const router = useRouter();
  const [embedded, setEmbedded] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY);

  useEffect(() => {
    setEmbedded(isEmbedModeFromWindow());
    emitMatcherEvent("started", { mode: "patient" });
  }, []);

  function update(field: keyof FormData, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setError(null);
  }

  function canAdvance() {
    if (step === 1) return form.condition.trim().length >= 2;
    return true; // every other step is optional
  }

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    try {
      const body = {
        condition: form.condition.trim(),
        stage: form.stage.trim() || undefined,
        age: form.age ? parseInt(form.age, 10) : undefined,
        sex: form.sex || undefined,
        pregnant:
          form.sex === "female" && form.pregnant
            ? form.pregnant === "yes"
            : undefined,
        biomarkers: form.biomarkers.trim() || undefined,
        prior_treatments: form.prior_treatments.trim() || undefined,
        ecog: form.ecog !== "" ? parseInt(form.ecog, 10) : undefined,
        zip: form.zip.trim() || undefined,
        travel_radius_miles: form.travel_radius_miles
          ? parseInt(form.travel_radius_miles, 10)
          : undefined,
        max_results: 25,
      };

      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.status === 401) {
        router.push("/auth/login?returnTo=/match");
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Something went wrong. Please try again.");
        emitMatcherEvent("error", { mode: "patient", payload: { status: res.status } });
        return;
      }

      const data = await res.json();
      emitMatcherEvent("submitted", {
        mode: "patient",
        payload: { result_count: data?.results?.length ?? 0 },
      });
      sessionStorage.setItem("matchResults", JSON.stringify(data));
      sessionStorage.setItem("matchProfile", JSON.stringify(body));
      router.push(embedded ? "/match/results?embed=1" : "/match/results");
    } catch {
      setError("Unable to reach the server. Please check your connection.");
      emitMatcherEvent("error", { mode: "patient", payload: { stage: "network" } });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      {!embedded && (
        <nav className="border-b border-gray-100 bg-white px-6 py-4">
          <Link href="/" aria-label="Home" className="inline-flex items-center">
            <Logo variant="primary" className="h-7 w-auto" />
          </Link>
        </nav>
      )}

      <div className="flex-1 flex items-start justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <ProgressStepper currentStep={step} totalSteps={STEPS.length} labels={STEPS} />

          {/* Step 1 — Condition */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  What condition are you looking to match?
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the diagnosis you want trials for.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="condition">Condition or diagnosis</Label>
                <Input
                  id="condition"
                  placeholder="e.g. non-small cell lung cancer"
                  value={form.condition}
                  onChange={(e) => update("condition", e.target.value)}
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stage">Stage (optional)</Label>
                <Input
                  id="stage"
                  placeholder="e.g. stage IV, metastatic"
                  value={form.stage}
                  onChange={(e) => update("stage", e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Step 2 — About you */}
          {step === 2 && (
            <div className="space-y-4">
              <h1 className="text-xl font-semibold text-gray-900">About you</h1>
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 58"
                  value={form.age}
                  onChange={(e) => update("age", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sex">Sex</Label>
                <Select value={form.sex} onValueChange={(v) => update("sex", v ?? "")}>
                  <SelectTrigger id="sex">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {form.sex === "female" && (
                <div className="space-y-2">
                  <Label htmlFor="pregnant">Currently pregnant?</Label>
                  <Select value={form.pregnant} onValueChange={(v) => update("pregnant", v ?? "")}>
                    <SelectTrigger id="pregnant">
                      <SelectValue placeholder="Prefer not to say" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no">No</SelectItem>
                      <SelectItem value="yes">Yes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}

          {/* Step 3 — Clinical details */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Clinical details (optional)
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  The more you share, the more criteria we can resolve. Leave
                  blank if unknown — missing info never excludes a trial.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="biomarkers">Biomarkers</Label>
                <Textarea
                  id="biomarkers"
                  placeholder="e.g. HER2 negative, EGFR positive, PD-L1 high"
                  value={form.biomarkers}
                  onChange={(e) => update("biomarkers", e.target.value)}
                  rows={2}
                />
                <p className="text-xs text-gray-400">
                  One per item: name then status (comma-separated).
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="prior_treatments">Prior treatments</Label>
                <Textarea
                  id="prior_treatments"
                  placeholder="e.g. carboplatin, pembrolizumab, radiation"
                  value={form.prior_treatments}
                  onChange={(e) => update("prior_treatments", e.target.value)}
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ecog">ECOG performance status</Label>
                <Select value={form.ecog} onValueChange={(v) => update("ecog", v ?? "")}>
                  <SelectTrigger id="ecog">
                    <SelectValue placeholder="Unknown" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">0 — fully active</SelectItem>
                    <SelectItem value="1">1 — restricted, ambulatory</SelectItem>
                    <SelectItem value="2">2 — up &gt;50% of waking hours</SelectItem>
                    <SelectItem value="3">3 — limited self-care</SelectItem>
                    <SelectItem value="4">4 — fully disabled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 4 — Location */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Location (optional)</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Helps us surface trials with nearby recruiting sites.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="zip">ZIP code</Label>
                <Input
                  id="zip"
                  placeholder="e.g. 02115"
                  value={form.zip}
                  onChange={(e) => update("zip", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="radius">Willing to travel (miles)</Label>
                <Input
                  id="radius"
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 100"
                  value={form.travel_radius_miles}
                  onChange={(e) => update("travel_radius_miles", e.target.value)}
                />
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            {step > 1 ? (
              <Button
                variant="ghost"
                onClick={() => setStep((s) => s - 1)}
                disabled={loading}
              >
                Back
              </Button>
            ) : (
              <span />
            )}

            {step < STEPS.length ? (
              <Button onClick={() => setStep((s) => s + 1)} disabled={!canAdvance()}>
                Continue
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={loading || !form.condition.trim()}>
                {loading ? "Matching…" : "Find trials"}
              </Button>
            )}
          </div>

          {step > 1 && step < STEPS.length && (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="block w-full text-center text-sm text-gray-400 hover:text-gray-600"
            >
              Skip the rest and match now
            </button>
          )}

          <p className="pt-2 text-center text-xs text-gray-400">
            Informational only. Not medical advice or a guarantee of eligibility.
          </p>
        </div>
      </div>
    </main>
  );
}
