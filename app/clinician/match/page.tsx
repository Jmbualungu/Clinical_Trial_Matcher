"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { useRouter } from "next/navigation";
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
import { emitMatcherEvent, isEmbedModeFromWindow } from "@/lib/embed/events";

export default function ClinicianMatchPage() {
  const router = useRouter();
  const [embedded, setEmbedded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    condition: "",
    age: "",
    sex: "",
    city: "",
    state: "",
    medications: "",
    additional_notes: "",
  });

  useEffect(() => {
    setEmbedded(isEmbedModeFromWindow());
    emitMatcherEvent("started", { mode: "clinician" });
  }, []);

  function update(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setError(null);
  }

  async function handleSubmit() {
    if (!form.condition.trim()) { setError("Condition is required."); return; }
    setLoading(true);
    setError(null);
    try {
      const body = {
        condition: form.condition.trim(),
        age: form.age ? parseInt(form.age) : undefined,
        sex: form.sex || undefined,
        location: form.city || form.state
          ? { city: form.city || undefined, state: form.state || undefined }
          : undefined,
        max_results: 50,
      };

      const res = await fetch("/api/match/retrieve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.status === 401) { router.push("/auth/login?returnTo=/clinician/match"); return; }
      if (!res.ok) { const d = await res.json(); setError(d.error ?? "Server error"); return; }

      const data = await res.json();
      emitMatcherEvent("submitted", {
        mode: "clinician",
        payload: { candidate_count: data?.candidates?.length ?? 0 },
      });
      sessionStorage.setItem("clinicianMatchResults", JSON.stringify(data));
      sessionStorage.setItem("clinicianMatchProfile", JSON.stringify({
        ...body,
        medications: form.medications ? form.medications.split(",").map((m) => m.trim()) : [],
        additional_notes: form.additional_notes,
      }));
      const resultsHref = embedded
        ? "/clinician/match/results?embed=1"
        : "/clinician/match/results";
      router.push(resultsHref);
    } catch {
      setError("Unable to reach server.");
      emitMatcherEvent("error", { mode: "clinician", payload: { stage: "network" } });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      {!embedded && (
        <nav className="border-b border-gray-100 bg-white px-6 py-4 flex items-center justify-between">
          <Link href="/" aria-label="Home" className="inline-flex items-center"><Logo variant="primary" className="h-7 w-auto" /></Link>
          <span className="text-xs font-medium text-blue-700 bg-blue-50 border border-blue-100 rounded px-2 py-1">
            Clinician Mode
          </span>
        </nav>
      )}

      <div className="flex-1 flex items-start justify-center px-4 py-10">
        <div className="w-full max-w-lg space-y-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Patient trial search</h1>
            <p className="text-sm text-gray-500 mt-1">
              Enter patient details for a structured eligibility analysis.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="condition">Condition / diagnosis *</Label>
              <Input
                id="condition"
                placeholder="e.g. non-small cell lung cancer, stage IIIB"
                value={form.condition}
                onChange={(e) => update("condition", e.target.value)}
                autoFocus
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="age">Age</Label>
                <Input id="age" type="number" min={0} max={120} placeholder="e.g. 58"
                  value={form.age} onChange={(e) => update("age", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Sex</Label>
                <Select value={form.sex} onValueChange={(v) => update("sex", v ?? "")}>
                  <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="city">City</Label>
                <Input id="city" placeholder="e.g. Boston" value={form.city}
                  onChange={(e) => update("city", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="state">State</Label>
                <Input id="state" placeholder="e.g. MA" value={form.state}
                  onChange={(e) => update("state", e.target.value)} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="medications">Current medications</Label>
              <Input id="medications" placeholder="Comma-separated, e.g. metformin, lisinopril"
                value={form.medications} onChange={(e) => update("medications", e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Additional clinical notes</Label>
              <Textarea id="notes" placeholder="Relevant history, recent labs, prior treatments…"
                rows={3} value={form.additional_notes}
                onChange={(e) => update("additional_notes", e.target.value)} />
            </div>

            {error && (
              <p
                role="alert"
                className="text-sm text-red-600 bg-red-50 border border-red-100 rounded px-3 py-2"
              >
                {error}
              </p>
            )}

            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              disabled={loading} onClick={handleSubmit}>
              {loading ? "Searching…" : "Search trials"}
            </Button>
          </div>

          <p className="text-xs text-center text-gray-400 leading-relaxed">
            Plain-language prescreening for review by the study team. Final eligibility
            determinations are made by the study team. AI-assisted prescreening supports —
            does not replace — professional judgment.
          </p>
        </div>
      </div>
    </main>
  );
}
