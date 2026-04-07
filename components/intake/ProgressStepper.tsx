"use client";

import { Progress } from "@/components/ui/progress";

interface Props {
  currentStep: number;
  totalSteps: number;
  labels: string[];
}

export function ProgressStepper({ currentStep, totalSteps, labels }: Props) {
  const pct = Math.round((currentStep / totalSteps) * 100);
  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between text-xs text-gray-500">
        <span>Step {currentStep} of {totalSteps}</span>
        <span>{labels[currentStep - 1]}</span>
      </div>
      <Progress value={pct} className="h-2" />
    </div>
  );
}
