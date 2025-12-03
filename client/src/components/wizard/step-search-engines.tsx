import { Check, Globe, MapPin, Clock } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { type ProjectFormData, type SearchEngine, timeFrameOptions } from "@shared/schema";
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

  const updateRankingType = (rankingType: SearchEngine["rankingType"]) => {
    const updatedEngines = formData.searchEngines.map((engine) =>
      engine.id === "google" ? { ...engine, rankingType } : engine
    );
    updateFormData({ searchEngines: updatedEngines });
  };

  const updateTimeFrame = (timeFrame: SearchEngine["timeFrame"]) => {
    const updatedEngines = formData.searchEngines.map((engine) =>
      engine.id === "google" ? { ...engine, timeFrame } : engine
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
              Ranking Type
            </Label>
            <p className="text-xs text-muted-foreground">
              Choose which type of rankings to track
            </p>
            <RadioGroup
              value={googleEngine.rankingType}
              onValueChange={(value) =>
                updateRankingType(value as SearchEngine["rankingType"])
              }
              className="grid grid-cols-3 gap-3 pt-2"
            >
              <Label
                htmlFor="google-organic"
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border-2 p-4 cursor-pointer transition-all hover-elevate",
                  googleEngine.rankingType === "organic"
                    ? "border-primary bg-primary/5"
                    : "border-border"
                )}
              >
                <RadioGroupItem
                  value="organic"
                  id="google-organic"
                  className="sr-only"
                  data-testid="radio-google-organic"
                />
                <Globe className="h-5 w-5" />
                <span className="text-sm font-medium">Organic</span>
              </Label>
              <Label
                htmlFor="google-local"
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border-2 p-4 cursor-pointer transition-all hover-elevate",
                  googleEngine.rankingType === "local"
                    ? "border-primary bg-primary/5"
                    : "border-border"
                )}
              >
                <RadioGroupItem
                  value="local"
                  id="google-local"
                  className="sr-only"
                  data-testid="radio-google-local"
                />
                <MapPin className="h-5 w-5" />
                <span className="text-sm font-medium">Local</span>
              </Label>
              <Label
                htmlFor="google-both"
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border-2 p-4 cursor-pointer transition-all hover-elevate",
                  googleEngine.rankingType === "both"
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
                  <Globe className="h-4 w-4" />
                  <MapPin className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium">Both</span>
              </Label>
            </RadioGroup>
          </div>

          <div className="mt-6 pt-4 border-t space-y-3">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Time Frame
            </Label>
            <p className="text-xs text-muted-foreground">
              Filter search results by time period
            </p>
            <RadioGroup
              value={googleEngine.timeFrame || "w"}
              onValueChange={(value) =>
                updateTimeFrame(value as SearchEngine["timeFrame"])
              }
              className="grid grid-cols-2 gap-3 pt-2"
            >
              {timeFrameOptions.map((option) => (
                <Label
                  key={option.value}
                  htmlFor={`timeframe-${option.value}`}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-lg border-2 p-3 cursor-pointer transition-all hover-elevate",
                    (googleEngine.timeFrame || "w") === option.value
                      ? "border-primary bg-primary/5"
                      : "border-border"
                  )}
                >
                  <RadioGroupItem
                    value={option.value}
                    id={`timeframe-${option.value}`}
                    className="sr-only"
                    data-testid={`radio-timeframe-${option.value}`}
                  />
                  <span className="text-sm font-medium">{option.label}</span>
                </Label>
              ))}
            </RadioGroup>
          </div>

          <div className="mt-4 pt-4 border-t space-y-2">
            <div className="flex items-start gap-2">
              <Globe className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-xs font-medium">Organic Rankings</p>
                <p className="text-xs text-muted-foreground">Standard search results based on SEO</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-xs font-medium">Local Rankings</p>
                <p className="text-xs text-muted-foreground">Location-based results (Google Maps, Local Pack)</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
