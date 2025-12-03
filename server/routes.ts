import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProjectSchema, type RankingResult } from "@shared/schema";
import { z } from "zod";

const SERPER_API_KEY = process.env.SERPER_API_KEY;

interface SerperResult {
  position: number;
  title: string;
  link: string;
  snippet?: string;
}

interface SerperResponse {
  organic?: SerperResult[];
  local?: { results?: SerperResult[] };
}

async function searchSerper(
  query: string,
  location: string,
  countryCode: string,
  timeFrame: string
): Promise<SerperResponse> {
  const response = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "X-API-KEY": SERPER_API_KEY || "",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      q: query,
      location: location,
      gl: countryCode.toLowerCase(),
      tbs: `qdr:${timeFrame}`,
      num: 100,
    }),
  });

  if (!response.ok) {
    throw new Error(`Serper API error: ${response.statusText}`);
  }

  return response.json();
}

function extractDomain(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^(https?:\/\/)?(www\.)?/, "").split("/")[0];
  }
}

function findPositionInResults(
  results: SerperResult[],
  targetDomain: string
): number | null {
  const normalizedTarget = extractDomain(targetDomain);
  for (const result of results) {
    const resultDomain = extractDomain(result.link);
    if (resultDomain.includes(normalizedTarget) || normalizedTarget.includes(resultDomain)) {
      return result.position;
    }
  }
  return null;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/projects", async (_req, res) => {
    try {
      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const project = await storage.getProject(id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const parseResult = insertProjectSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({
          error: "Validation failed",
          details: parseResult.error.issues,
        });
      }

      const project = await storage.createProject(parseResult.data);
      res.status(201).json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  app.patch("/api/projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const existingProject = await storage.getProject(id);
      if (!existingProject) {
        return res.status(404).json({ error: "Project not found" });
      }

      const partialSchema = insertProjectSchema.partial();
      const parseResult = partialSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({
          error: "Validation failed",
          details: parseResult.error.issues,
        });
      }

      const updatedProject = await storage.updateProject(id, parseResult.data);
      res.json(updatedProject);
    } catch (error) {
      res.status(500).json({ error: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteProject(id);
      if (!deleted) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  app.post("/api/projects/:id/check-rankings", async (req, res) => {
    try {
      if (!SERPER_API_KEY) {
        return res.status(500).json({ error: "Serper API key not configured" });
      }

      const { id } = req.params;
      const project = await storage.getProject(id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const googleEngine = project.searchEngines.find((e) => e.id === "google");
      const timeFrame = googleEngine?.timeFrame || "w";
      
      const countryMap: Record<string, string> = {
        US: "United States",
        GB: "United Kingdom",
        CA: "Canada",
        AU: "Australia",
        DE: "Germany",
        FR: "France",
        ES: "Spain",
        IT: "Italy",
        NL: "Netherlands",
        BR: "Brazil",
        IN: "India",
        JP: "Japan",
        CN: "China",
        KR: "South Korea",
        SG: "Singapore",
      };
      
      const location = countryMap[project.country] || project.country;
      const results: RankingResult[] = [];

      for (const keyword of project.keywords) {
        try {
          const serperResponse = await searchSerper(
            keyword.text,
            location,
            project.country,
            timeFrame
          );

          const organicResults = serperResponse.organic || [];
          const topResults = organicResults.slice(0, 10).map((r) => ({
            position: r.position,
            title: r.title,
            link: r.link,
            snippet: r.snippet,
          }));

          const websitePosition = findPositionInResults(organicResults, project.websiteUrl);

          const competitorPositions: Record<string, number | null> = {};
          for (const competitor of project.competitors) {
            competitorPositions[competitor.url] = findPositionInResults(
              organicResults,
              competitor.url
            );
          }

          results.push({
            keyword: keyword.text,
            keywordId: keyword.id,
            websitePosition,
            competitorPositions,
            topResults,
            checkedAt: new Date().toISOString(),
          });

          await new Promise((resolve) => setTimeout(resolve, 500));
        } catch (keywordError) {
          console.error(`Error checking keyword "${keyword.text}":`, keywordError);
          results.push({
            keyword: keyword.text,
            keywordId: keyword.id,
            websitePosition: null,
            competitorPositions: {},
            topResults: [],
            checkedAt: new Date().toISOString(),
          });
        }
      }

      res.json({
        projectId: id,
        timeFrame,
        results,
        checkedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Error checking rankings:", error);
      res.status(500).json({ error: "Failed to check rankings" });
    }
  });

  return httpServer;
}
