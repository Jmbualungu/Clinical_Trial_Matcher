"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProgressStepper } from "@/components/intake/ProgressStepper";
import { emitMatcherEvent, isEmbedModeFromWindow } from "@/lib/embed/events";

const STEPS = ["Condition", "About you", "Location"];

interface FormData {
  condition: string;
  age: string;
  sex: string;
  city: string;
  state: string;
}

export default function MatchPage() {
  const router = useRouter();
  const [embedded, setEmbedded] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>({
    condition: "",
    age: "",
    sex: "",
    city: "",
    state: "",
  });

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
    if (step === 2) return !!form.age && !!form.sex;
    return true;
  }

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    try {
      const body = {
        condition: form.condition.trim(),
        age: form.age ? parseInt(form.age) : undefined,
        sex: form.sex || undefined,
        location:
          form.city || form.state
            ? { city: form.city || undefined, state: form.state || undefined }
            : undefined,
        max_results: 20,
      };

      const res = await fetch("/api/match/retrieve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.status === 401) {
        router.push("/auth/login?returnTo=/match");
        return;
      }

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      const data = await res.json();
      emitMatcherEvent("submitted", {
        mode: "patient",
        payload: { candidate_count: data?.candidates?.length ?? 0 },
      });
      // Store results in sessionStorage and navigate to results page
      sessionStorage.setItem("matchResults", JSON.stringify(data));
      sessionStorage.setItem("matchProfile", JSON.stringify(body));
      const resultsHref = embedded ? "/match/results?embed=1" : "/match/results";
      router.push(resultsHref);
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
          <Link href="/" aria-label="Home" className="inline-flex items-center"><Logo variant="primary" className="h-7 w-auto" /></Link>
        </nav>
      )}

      <div className="flex-1 flex items-start justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <ProgressStepper currentStep={step} totalSteps={3} labels={STEPS} />

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">

            {/* Step 1 — Condition */}
            {step === 1 && (
              <>
                <div>
                  <h1 className="text-xl font-semibold text-gray-900 mb-1">
                    What condition are you looking for trials for?
                  </h1>
                  <p className="text-sm text-gray-500">
                    Use plain language — no medical codes needed.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="condition">Condition</Label>
                  <Input
                    id="condition"
                    placeholder="e.g. type 2 diabetes, breast cancer, Parkinson's"
                    value={form.condition}
                    onChange={(e) => update("condition", e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && canAdvance() && setStep(2)}
                    autoFocus
                  />
                </div>
              </>
            )}

            {/* Step 2 — Demographics */}
            {step === 2 && (
              <>
                <div>
                  <h1 className="text-xl font-semibold text-gray-900 mb-1">
                    A little about you
                  </h1>
                  <p className="text-sm text-gray-500">
                    This helps us filter out trials you wouldn&apos;t qualify for based on age or sex.
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="age">Your age</Label>
                    <Input
                      id="age"
                      type="number"
                      min={0}
                      max={120}
                      placeholder="e.g. 52"
                      value={form.age}
                      onChange={(e) => update("age", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Sex</Label>
                    <Select value={form.sex} onValueChange={(v) => update("sex", v ?? "")}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select…" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other / prefer not to say</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            )}

            {/* Step 3 — Location */}
            {step === 3 && (
              <>
                <div>
                  <h1 className="text-xl font-semibold text-gray-900 mb-1">
                    Where are you located?
                  </h1>
                  <p className="text-sm text-gray-500">
                    Optional — helps us find trials with sites near you.
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      placeholder="e.g. Chicago"
                      value={form.city}
                      onChange={(e) => update("city", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      placeholder="e.g. IL"
                      value={form.state}
                      onChange={(e) => update("state", e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            {error && (
              <p
                role="alert"
                className="text-sm text-red-600 bg-red-50 border border-red-100 rounded px-3 py-2"
              >
                {error}
              </p>
            )}

            <div className="flex gap-3 pt-1">
              {step > 1 && (
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setStep((s) => s - 1)}
                  disabled={loading}
                >
                  Back
                </Button>
              )}
              {step < 3 ? (
                <Button
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={!canAdvance()}
                  onClick={() => setStep((s) => s + 1)}
                >
                  Continue
                </Button>
              ) : (
                <Button
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={loading}
                  onClick={handleSubmit}
                >
                  {loading ? "Searching…" : "Find trials"}
                </Button>
              )}
            </div>
          </div>

          <p className="text-xs text-center text-gray-400">
            For informational purposes only. Always consult a healthcare provider.
          </p>
        </div>
      </div>
    </main>
  );
}
