import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Globe, 
  MapPin, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  Search,
  Users,
  Target,
  Eye,
  BarChart3,
  Calendar,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  RefreshCw
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggle";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Area,
  AreaChart
} from "recharts";
import type { Project, RankingResult } from "@shared/schema";
import { countries, timezones, timeFrameOptions } from "@shared/schema";
import { SiGoogle } from "react-icons/si";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface RankingResponse {
  projectId: string;
  timeFrame: string;
  results: RankingResult[];
  checkedAt: string;
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function generateDeterministicRankingData(keywords: { id: string; text: string; category?: string }[]) {
  return keywords.map((kw, index) => {
    const hash = hashString(kw.id + kw.text);
    const currentRank = (hash % 45) + 1;
    const previousRank = currentRank + ((hash % 11) - 5);
    const searchVolume = ((hash % 50) + 1) * 200;
    const isLocal = kw.category?.toLowerCase() === "local" || kw.text.toLowerCase().includes("near me");
    
    return {
      id: kw.id,
      keyword: kw.text,
      currentRank,
      previousRank: Math.max(1, previousRank),
      searchVolume,
      type: isLocal ? "local" : "organic",
    };
  });
}

function generateDeterministicChartData(projectId: string) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const baseHash = hashString(projectId);
  
  return days.map((day, i) => {
    const dayHash = hashString(projectId + day + i.toString());
    return {
      day,
      avgPosition: 8 + (dayHash % 12),
    };
  });
}

function PositionBadge({ current, previous }: { current: number; previous: number }) {
  const diff = previous - current;
  
  if (diff > 0) {
    return (
      <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
        <ChevronUp className="h-4 w-4" />
        <span className="text-sm font-medium">+{diff}</span>
      </div>
    );
  } else if (diff < 0) {
    return (
      <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
        <ChevronDown className="h-4 w-4" />
        <span className="text-sm font-medium">{diff}</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1 text-muted-foreground">
      <Minus className="h-4 w-4" />
      <span className="text-sm">0</span>
    </div>
  );
}

function RankBadge({ rank }: { rank: number | null }) {
  if (rank === null || rank >= 100) {
    return (
      <span className="inline-flex h-7 items-center justify-center rounded-md px-2 text-xs font-medium bg-muted text-muted-foreground">
        Not found
      </span>
    );
  }
  
  let colorClass = "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
  if (rank <= 3) {
    colorClass = "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
  } else if (rank <= 10) {
    colorClass = "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
  } else if (rank <= 20) {
    colorClass = "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";
  }
  
  return (
    <span className={`inline-flex h-7 w-7 items-center justify-center rounded-md text-sm font-semibold ${colorClass}`}>
      {rank}
    </span>
  );
}

export default function Dashboard() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [rankingResults, setRankingResults] = useState<RankingResult[] | null>(null);
  const [lastChecked, setLastChecked] = useState<string | null>(null);

  const { data: project, isLoading } = useQuery<Project>({
    queryKey: ["/api/projects", id],
  });

  const checkRankingsMutation = useMutation({
    mutationFn: async (projectId: string) => {
      const response = await apiRequest("POST", `/api/projects/${projectId}/check-rankings`);
      return response.json() as Promise<RankingResponse>;
    },
    onSuccess: (data) => {
      setRankingResults(data.results);
      setLastChecked(data.checkedAt);
      toast({
        title: "Rankings Updated",
        description: `Successfully checked ${data.results.length} keyword${data.results.length !== 1 ? "s" : ""} via Serper API.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to check rankings",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <header className="border-b bg-card">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-8 w-8" />
          </div>
        </header>
        <main className="flex-1 py-8">
          <div className="mx-auto max-w-7xl space-y-6 px-6">
            <Skeleton className="h-32 w-full" />
            <div className="grid gap-4 md:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-28 w-full" />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    );
  }

  const hasRealData = rankingResults !== null && rankingResults.length > 0;
  
  const rankingData = hasRealData 
    ? rankingResults.map((r) => ({
        id: r.keywordId,
        keyword: r.keyword,
        currentRank: r.websitePosition || 100,
        previousRank: r.websitePosition || 100,
        searchVolume: 0,
        type: "organic" as const,
        competitorPositions: r.competitorPositions,
        topResults: r.topResults,
      }))
    : generateDeterministicRankingData(project.keywords || []);
  
  const chartData = generateDeterministicChartData(project.id);
  const countryName = countries.find((c) => c.code === project.country)?.name || project.country;
  const timezoneName = timezones.find((t) => t.value === project.timezone)?.label || project.timezone;
  
  const rankedKeywords = rankingData.filter((kw) => kw.currentRank <= 100);
  const avgPosition = rankedKeywords.length > 0 
    ? Math.round(rankedKeywords.reduce((acc, kw) => acc + kw.currentRank, 0) / rankedKeywords.length)
    : 0;
  
  const top10Count = rankingData.filter((kw) => kw.currentRank <= 10).length;
  const top3Count = rankingData.filter((kw) => kw.currentRank <= 3).length;
  const visibility = rankingData.length > 0 
    ? Math.round((top10Count / rankingData.length) * 100) 
    : 0;

  const googleEngine = project.searchEngines?.find(e => e.id === "google");
  const rankingType = googleEngine?.rankingType || "organic";
  const timeFrame = googleEngine?.timeFrame || "w";
  const timeFrameLabel = timeFrameOptions.find(t => t.value === timeFrame)?.label || "Past Week";

  return (
    <div className="flex min-h-screen flex-col bg-muted/30" data-testid="page-dashboard">
      <header className="sticky top-0 z-50 border-b bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                  <span className="text-lg font-bold text-primary-foreground">R</span>
                </div>
                <span className="text-xl font-semibold">RankTracker</span>
              </div>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            {lastChecked && (
              <Badge variant="outline" className="gap-1">
                <Clock className="h-3 w-3" />
                {new Date(lastChecked).toLocaleTimeString()}
              </Badge>
            )}
            {hasRealData && (
              <Badge variant="secondary" className="gap-1">
                <RefreshCw className="h-3 w-3" />
                Live Data
              </Badge>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 py-6">
        <div className="mx-auto max-w-7xl space-y-6 px-6">
          <Card data-testid="card-project-header">
            <CardContent className="p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold" data-testid="text-project-name">
                      {project.name}
                    </h1>
                    <Badge variant="secondary" className="gap-1">
                      <SiGoogle className="h-3 w-3" />
                      Google
                    </Badge>
                    <Badge variant="outline" className="gap-1 capitalize">
                      {rankingType === "both" ? (
                        <>
                          <Globe className="h-3 w-3" />
                          <MapPin className="h-3 w-3" />
                          Organic + Local
                        </>
                      ) : rankingType === "local" ? (
                        <>
                          <MapPin className="h-3 w-3" />
                          Local
                        </>
                      ) : (
                        <>
                          <Globe className="h-3 w-3" />
                          Organic
                        </>
                      )}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <a 
                      href={project.websiteUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 hover:text-foreground transition-colors"
                      data-testid="link-website"
                    >
                      <ExternalLink className="h-4 w-4" />
                      {project.websiteUrl}
                    </a>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {countryName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {timezoneName}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="gap-1">
                    <Clock className="h-3 w-3" />
                    {timeFrameLabel}
                  </Badge>
                  <Button 
                    size="sm" 
                    className="gap-1" 
                    onClick={() => checkRankingsMutation.mutate(project.id)}
                    disabled={checkRankingsMutation.isPending || project.keywords.length === 0}
                    data-testid="button-check-rankings"
                  >
                    {checkRankingsMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Checking...
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4" />
                        Check Rankings
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card data-testid="card-avg-position">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Average Position</p>
                    <p className="mt-1 text-3xl font-bold">{avgPosition || "—"}</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1 text-sm text-green-600 dark:text-green-400">
                  <ArrowUpRight className="h-4 w-4" />
                  <span>+2.3 from last week</span>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-visibility">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Visibility Score</p>
                    <p className="mt-1 text-3xl font-bold">{visibility}%</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-2/10">
                    <Eye className="h-5 w-5 text-chart-2" />
                  </div>
                </div>
                <div className="mt-3">
                  <Progress value={visibility} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-top-10">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Top 10 Rankings</p>
                    <p className="mt-1 text-3xl font-bold">{top10Count}</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-3/10">
                    <TrendingUp className="h-5 w-5 text-chart-3" />
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  {top3Count} in top 3 positions
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-keywords-tracked">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Keywords Tracked</p>
                    <p className="mt-1 text-3xl font-bold">{project.keywords?.length || 0}</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-4/10">
                    <BarChart3 className="h-5 w-5 text-chart-4" />
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  {project.competitors?.filter(c => c.url).length || 0} competitors
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2" data-testid="card-ranking-chart">
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
                <CardTitle>Ranking Trend</CardTitle>
                <div className="flex gap-2">
                  <Badge variant="outline">7 Days</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorPosition" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis 
                        dataKey="day" 
                        className="text-xs"
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      />
                      <YAxis 
                        reversed 
                        domain={[1, 50]}
                        className="text-xs"
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        label={{ 
                          value: 'Position', 
                          angle: -90, 
                          position: 'insideLeft',
                          fill: 'hsl(var(--muted-foreground))'
                        }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="avgPosition" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={2}
                        fill="url(#colorPosition)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-ranking-distribution">
              <CardHeader>
                <CardTitle>Ranking Distribution</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-green-500" />
                      <span className="text-sm">Position 1-3</span>
                    </div>
                    <span className="font-medium">{top3Count}</span>
                  </div>
                  <Progress value={rankingData.length > 0 ? (top3Count / rankingData.length) * 100 : 0} className="h-2 bg-muted [&>div]:bg-green-500" />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-blue-500" />
                      <span className="text-sm">Position 4-10</span>
                    </div>
                    <span className="font-medium">{top10Count - top3Count}</span>
                  </div>
                  <Progress value={rankingData.length > 0 ? ((top10Count - top3Count) / rankingData.length) * 100 : 0} className="h-2 bg-muted [&>div]:bg-blue-500" />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-yellow-500" />
                      <span className="text-sm">Position 11-20</span>
                    </div>
                    <span className="font-medium">{rankingData.filter(kw => kw.currentRank > 10 && kw.currentRank <= 20).length}</span>
                  </div>
                  <Progress value={rankingData.length > 0 ? (rankingData.filter(kw => kw.currentRank > 10 && kw.currentRank <= 20).length / rankingData.length) * 100 : 0} className="h-2 bg-muted [&>div]:bg-yellow-500" />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-red-500" />
                      <span className="text-sm">Position 21+</span>
                    </div>
                    <span className="font-medium">{rankingData.filter(kw => kw.currentRank > 20).length}</span>
                  </div>
                  <Progress value={rankingData.length > 0 ? (rankingData.filter(kw => kw.currentRank > 20).length / rankingData.length) * 100 : 0} className="h-2 bg-muted [&>div]:bg-red-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card data-testid="card-keywords-table">
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
              <div>
                <CardTitle>Keyword Rankings</CardTitle>
                {!hasRealData && rankingData.length > 0 && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    Showing sample data. Click "Check Rankings" for live Google results.
                  </p>
                )}
              </div>
              <Badge variant="secondary">{rankingData.length} keywords</Badge>
            </CardHeader>
            <CardContent>
              {rankingData.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  <Search className="mx-auto h-10 w-10 opacity-50" />
                  <p className="mt-2">No keywords added yet</p>
                  <p className="text-sm">Add keywords to start tracking rankings</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[250px]">Keyword</TableHead>
                      <TableHead className="text-center">Your Position</TableHead>
                      {hasRealData && project.competitors?.filter(c => c.url).length > 0 && (
                        project.competitors?.filter(c => c.url).map((comp, idx) => (
                          <TableHead key={comp.id} className="text-center">
                            <span className="text-xs">Competitor {idx + 1}</span>
                          </TableHead>
                        ))
                      )}
                      <TableHead className="text-center">Type</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rankingData.map((kw) => (
                      <TableRow key={kw.id} data-testid={`row-keyword-${kw.id}`}>
                        <TableCell className="font-medium">{kw.keyword}</TableCell>
                        <TableCell className="text-center">
                          <RankBadge rank={kw.currentRank} />
                        </TableCell>
                        {hasRealData && project.competitors?.filter(c => c.url).length > 0 && (
                          project.competitors?.filter(c => c.url).map((comp) => (
                            <TableCell key={comp.id} className="text-center">
                              <RankBadge rank={(kw as any).competitorPositions?.[comp.url] ?? null} />
                            </TableCell>
                          ))
                        )}
                        <TableCell className="text-center">
                          <Badge variant="outline" className="gap-1 capitalize">
                            {kw.type === "local" ? (
                              <MapPin className="h-3 w-3" />
                            ) : (
                              <Globe className="h-3 w-3" />
                            )}
                            {kw.type}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {(project.competitors?.filter(c => c.url).length || 0) > 0 && (
            <Card data-testid="card-competitors">
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-4/10">
                    <Users className="h-5 w-5 text-chart-4" />
                  </div>
                  <CardTitle>Competitor Tracking</CardTitle>
                </div>
                <Badge variant="secondary">
                  {project.competitors?.filter(c => c.url).length || 0} competitors
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {project.competitors?.filter(c => c.url).map((competitor, index) => (
                    <div
                      key={competitor.id}
                      className="flex items-center gap-3 rounded-lg border p-4"
                      data-testid={`card-competitor-${competitor.id}`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-mono text-sm">{competitor.url}</p>
                      </div>
                      <a
                        href={competitor.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
