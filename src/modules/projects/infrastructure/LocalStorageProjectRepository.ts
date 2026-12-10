import type { Project } from "../domain/Project";
import type { ProjectRepository } from "../domain/ProjectRepository";
import { SEED_PROJECTS } from "./seedData";
import { ASL2 } from "./asl2";

const STORAGE_KEY = "minam_projects_db_react_v9";

export class LocalStorageProjectRepository implements ProjectRepository {
  private getStorage(): Project[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          if (!parsed.some((p: Project) => p.id === ASL2.id) && !localStorage.getItem(STORAGE_KEY + '_asl2_imported')) {
            parsed.unshift(ASL2);
            this.setStorage(parsed);
            localStorage.setItem(STORAGE_KEY + '_asl2_imported', '1');
          }
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Error leyendo de localStorage, cargando datos semilla", e);
    }
    // Seed initial data if empty
    this.setStorage(SEED_PROJECTS);
    localStorage.setItem(STORAGE_KEY + '_asl2_imported', '1');
    return SEED_PROJECTS;
  }

  private setStorage(projects: Project[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch (e) {
      console.warn("Error guardando en localStorage", e);
    }
  }

  async getAll(): Promise<Project[]> {
    return this.getStorage();
  }

  async getById(id: string): Promise<Project | null> {
    const list = this.getStorage();
    return list.find((p) => p.id === id) || null;
  }

  async save(project: Project): Promise<Project> {
    const list = this.getStorage();
    const existingIndex = list.findIndex((p) => p.id === project.id);
    let updated: Project[];
    if (existingIndex >= 0) {
      updated = [...list];
      updated[existingIndex] = project;
    } else {
      updated = [project, ...list];
    }
    this.setStorage(updated);
    return project;
  }

  async update(project: Project): Promise<Project> {
    return this.save(project);
  }

  async delete(id: string): Promise<boolean> {
    const list = this.getStorage();
    const updated = list.filter((p) => p.id !== id);
    this.setStorage(updated);
    return true;
  }
}

export const projectRepository: ProjectRepository = new LocalStorageProjectRepository();
