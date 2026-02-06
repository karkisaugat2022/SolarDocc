# Database Handover Guide

1. Create a project at https://neon.tech
2. Run this SQL in the Neon "SQL Editor":

```sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY, 
  username TEXT UNIQUE, 
  password TEXT, 
  role TEXT, 
  client_name TEXT, 
  email TEXT
);

CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY, 
  name TEXT, 
  location TEXT, 
  capacity TEXT, 
  status TEXT, 
  client TEXT, 
  pipeline_info TEXT, 
  injected_media JSONB, 
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS findings (
  id TEXT PRIMARY KEY, 
  project_id TEXT, 
  component_id TEXT, 
  type TEXT, 
  severity TEXT, 
  delta_t TEXT, 
  action TEXT, 
  notes TEXT, 
  visual_observation TEXT, 
  observation_details TEXT, 
  x FLOAT, 
  y FLOAT, 
  width FLOAT, 
  height FLOAT, 
  color TEXT, 
  rotation FLOAT
);
```