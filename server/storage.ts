import {
  type User,
  type InsertUser,
  type Project,
  type InsertProject,
  type Keyword,
  type SearchEngine,
  type Competitor,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private projects: Map<string, Project>;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    
    const sampleProject: Project = {
      id: "demo-project",
      name: "My Business Website",
      websiteUrl: "https://mybusiness.com",
      country: "US",
      timezone: "America/New_York",
      keywords: [
        { id: "kw1", text: "local plumber services", category: "Services" },
        { id: "kw2", text: "emergency plumbing repair", category: "Services" },
        { id: "kw3", text: "water heater installation", category: "Products" },
        { id: "kw4", text: "drain cleaning near me", category: "Local" },
        { id: "kw5", text: "plumber reviews", category: "Brand" },
        { id: "kw6", text: "24 hour plumber", category: "Services" },
        { id: "kw7", text: "bathroom renovation contractor", category: "Services" },
        { id: "kw8", text: "pipe repair service", category: "Services" },
      ],
      searchEngines: [
        { id: "google", name: "Google", enabled: true, rankingType: "both" },
      ],
      competitors: [
        { id: "comp1", url: "https://competitor1.com" },
        { id: "comp2", url: "https://competitor2.com" },
        { id: "comp3", url: "https://competitor3.com" },
      ],
      status: "active",
    };
    this.projects.set(sampleProject.id, sampleProject);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProjects(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }

  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = randomUUID();
    const project: Project = {
      ...insertProject,
      id,
      keywords: insertProject.keywords || [],
      searchEngines: insertProject.searchEngines || [],
      competitors: insertProject.competitors || [],
      status: insertProject.status || "draft",
    };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(
    id: string,
    updates: Partial<InsertProject>
  ): Promise<Project | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;

    const updatedProject: Project = {
      ...project,
      ...updates,
    };
    this.projects.set(id, updatedProject);
    return updatedProject;
  }

  async deleteProject(id: string): Promise<boolean> {
    return this.projects.delete(id);
  }
}

export const storage = new MemStorage();
