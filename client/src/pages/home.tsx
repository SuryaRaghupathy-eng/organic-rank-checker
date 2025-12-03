import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, BarChart3, Globe, MapPin, ExternalLink, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import type { Project } from "@shared/schema";

function ProjectCard({ project }: { project: Project }) {
  const keywordCount = project.keywords?.length || 0;
  const competitorCount = project.competitors?.filter(c => c.url).length || 0;
  const searchEngine = project.searchEngines?.[0];
  const rankingType = searchEngine?.rankingType || "organic";

  const rankingTypeLabel = {
    organic: "Organic",
    local: "Local",
    both: "Organic + Local",
  }[rankingType];

  return (
    <Link href={`/projects/${project.id}/dashboard`}>
      <Card 
        className="hover-elevate cursor-pointer transition-all"
        data-testid={`card-project-${project.id}`}
      >
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-lg font-semibold line-clamp-1">
              {project.name}
            </CardTitle>
            <Badge variant="secondary" className="shrink-0">
              {rankingTypeLabel}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="truncate">{project.websiteUrl}</span>
          </div>
          
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <span>{keywordCount} keywords</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-muted-foreground" />
              <span>{competitorCount} competitors</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span>{project.country}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function ProjectsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardHeader className="pb-2">
            <Skeleton className="h-6 w-3/4" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center justify-center py-16 text-center">
        <div className="rounded-full bg-primary/10 p-4 mb-4">
          <BarChart3 className="h-8 w-8 text-primary" />
        </div>
        <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
        <p className="text-muted-foreground mb-6 max-w-sm">
          Create your first project to start tracking your website's Google rankings
        </p>
        <Link href="/new-project">
          <Button size="lg" data-testid="button-add-first-project">
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Project
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
              R
            </div>
            <span className="text-xl font-semibold">RankTracker</span>
          </div>
          <div className="flex items-center gap-2">
            {projects && projects.length > 0 && (
              <Link href="/new-project">
                <Button data-testid="button-add-project">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Project
                </Button>
              </Link>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Your Projects</h1>
          <p className="text-muted-foreground">
            Monitor your website rankings across Google search results
          </p>
        </div>

        {isLoading ? (
          <ProjectsSkeleton />
        ) : !projects || projects.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
