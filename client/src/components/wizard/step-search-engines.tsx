import { Check, Monitor, Smartphone } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { type ProjectFormData, type SearchEngine } from "@shared/schema";
import { SiGoogle } from "react-icons/si";

interface StepSearchEnginesProps {
  formData: ProjectFormData;
  updateFormData: (data: Partial<ProjectFormData>) => void;
}

export function StepSearchEngines({
  formData,
  updateFormData,
}: StepSearchEnginesProps) {
  const googleEngine = formData.searchEngines.find((e) => e.id === "google");

  const updateDeviceType = (deviceType: SearchEngine["deviceType"]) => {
    const updatedEngines = formData.searchEngines.map((engine) =>
      engine.id === "google" ? { ...engine, deviceType } : engine
    );
    updateFormData({ searchEngines: updatedEngines });
  };

  if (!googleEngine) return null;

  return (
    <div className="space-y-8" data-testid="step-search-engines">
      <div className="text-center">
        <h2 className="text-2xl font-semibold tracking-tight">Search Engine Settings</h2>
        <p className="mt-2 text-muted-foreground">
          Configure how you want to track your Google rankings
        </p>
      </div>

      <div className="mx-auto max-w-md space-y-6">
        <div
          className="relative rounded-lg border-2 border-primary bg-primary/5 p-6"
          data-testid="card-engine-google"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white dark:bg-gray-800 shadow-sm">
              <SiGoogle className="h-6 w-6 text-[#4285F4]" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Google Search</h3>
              <p className="text-sm text-muted-foreground">Track your rankings on Google</p>
            </div>
            <div className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Check className="h-4 w-4" />
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-medium">
              Device Type
            </Label>
            <p className="text-xs text-muted-foreground">
              Choose which device types to track rankings for
            </p>
            <RadioGroup
              value={googleEngine.deviceType}
              onValueChange={(value) =>
                updateDeviceType(value as SearchEngine["deviceType"])
              }
              className="grid grid-cols-3 gap-3 pt-2"
            >
              <Label
                htmlFor="google-desktop"
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border-2 p-4 cursor-pointer transition-all hover-elevate",
                  googleEngine.deviceType === "desktop"
                    ? "border-primary bg-primary/5"
                    : "border-border"
                )}
              >
                <RadioGroupItem
                  value="desktop"
                  id="google-desktop"
                  className="sr-only"
                  data-testid="radio-google-desktop"
                />
                <Monitor className="h-5 w-5" />
                <span className="text-sm font-medium">Desktop</span>
              </Label>
              <Label
                htmlFor="google-mobile"
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border-2 p-4 cursor-pointer transition-all hover-elevate",
                  googleEngine.deviceType === "mobile"
                    ? "border-primary bg-primary/5"
                    : "border-border"
                )}
              >
                <RadioGroupItem
                  value="mobile"
                  id="google-mobile"
                  className="sr-only"
                  data-testid="radio-google-mobile"
                />
                <Smartphone className="h-5 w-5" />
                <span className="text-sm font-medium">Mobile</span>
              </Label>
              <Label
                htmlFor="google-both"
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border-2 p-4 cursor-pointer transition-all hover-elevate",
                  googleEngine.deviceType === "both"
                    ? "border-primary bg-primary/5"
                    : "border-border"
                )}
              >
                <RadioGroupItem
                  value="both"
                  id="google-both"
                  className="sr-only"
                  data-testid="radio-google-both"
                />
                <div className="flex gap-1">
                  <Monitor className="h-4 w-4" />
                  <Smartphone className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium">Both</span>
              </Label>
            </RadioGroup>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Rankings are tracked using Google Search results via Serper API
        </p>
      </div>
    </div>
  );
}
