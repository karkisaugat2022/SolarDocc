
export interface SolarProject {
  id: string; // SQL ID
  name: string;
  location: string;
  capacity: string;
  status: 'Ready' | 'Processing' | 'Issue Detected';
  client: string;
  pipelineInfo?: string;
  injectedMedia?: Record<string, any>;
  createdAt?: string;
}

export interface User {
  id?: number;
  username: string;
  password: string;
  role: 'admin' | 'client';
  clientName?: string;
  email?: string;
}

export interface Finding {
  id: string;
  projectId: string;
  title?: string;
  type: string;
  severity: string;
  deltaT: string;
  action: string;
  componentId: string;
  notes: string;
  visualObservation: string;
  observationDetails: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  rotation: number; // Added for advanced spatial alignment
}

export enum AppRoute {
  DASHBOARD = 'dashboard',
  DIGITAL_TWIN = 'digital_twin',
  REPORTS = 'reports'
}
