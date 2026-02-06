import { User, SolarProject, Finding } from '../types';

const API_BASE = '/api';

const handleResponse = async (res: Response) => {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API Error: ${res.status} - ${text}`);
  }
  return res.json();
};

export const apiService = {
  async getUsers(): Promise<User[]> {
    const res = await fetch(`${API_BASE}?resource=users`);
    return handleResponse(res);
  },
  async addUser(user: any): Promise<User> {
    const res = await fetch(`${API_BASE}?resource=users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    });
    return handleResponse(res);
  },
  async getProjects(): Promise<SolarProject[]> {
    const res = await fetch(`${API_BASE}?resource=projects`);
    return handleResponse(res);
  },
  async addProject(project: any): Promise<SolarProject> {
    const res = await fetch(`${API_BASE}?resource=projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project)
    });
    return handleResponse(res);
  },
  async updateProject(id: string, updates: any): Promise<void> {
    await fetch(`${API_BASE}?resource=projects&id=${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
  },
  async deleteProject(id: string): Promise<void> {
    await fetch(`${API_BASE}?resource=projects&id=${id}`, { method: 'DELETE' });
  },
  async getFindings(): Promise<Finding[]> {
    const res = await fetch(`${API_BASE}?resource=findings`);
    return handleResponse(res);
  },
  async syncFindings(findings: Finding[]): Promise<void> {
    await fetch(`${API_BASE}?resource=findings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ findings })
    });
  }
};