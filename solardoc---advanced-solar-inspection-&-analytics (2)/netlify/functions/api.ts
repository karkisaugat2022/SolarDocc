import { Handler } from '@netlify/functions';
import pkg from 'pg';
const { Client } = pkg;

const createClient = () => {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) throw new Error('DATABASE_URL environment variable is missing.');
  return new Client({
    connectionString: dbUrl,
    ssl: { rejectUnauthorized: false }
  });
};

const jsonResponse = (statusCode: number, data: any) => ({
  statusCode,
  headers: { 
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE'
  },
  body: JSON.stringify(data)
});

export const handler: Handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return jsonResponse(204, null);

  const client = createClient();
  const { resource, id } = event.queryStringParameters || {};
  const method = event.httpMethod;

  try {
    await client.connect();

    if (resource === 'users') {
      if (method === 'GET') {
        const res = await client.query('SELECT * FROM users');
        // Map database snake_case to frontend camelCase
        return jsonResponse(200, res.rows.map(r => ({
          id: r.id,
          username: r.username,
          password: r.password,
          role: r.role,
          clientName: r.client_name,
          email: r.email
        })));
      }
      if (method === 'POST') {
        const data = JSON.parse(event.body || '{}');
        const res = await client.query(
          'INSERT INTO users (username, password, role, client_name, email) VALUES ($1, $2, $3, $4, $5) RETURNING *',
          [data.username, data.password, data.role || 'client', data.clientName || data.name, data.email]
        );
        return jsonResponse(201, res.rows[0]);
      }
    }

    if (resource === 'projects') {
      if (method === 'GET') {
        const res = await client.query('SELECT * FROM projects ORDER BY created_at DESC');
        return jsonResponse(200, res.rows.map(r => ({
          ...r, 
          id: r.id.toString(),
          injectedMedia: r.injected_media, 
          pipelineInfo: r.pipeline_info
        })));
      }
      if (method === 'POST') {
        const data = JSON.parse(event.body || '{}');
        const res = await client.query(
          'INSERT INTO projects (name, location, capacity, status, client, pipeline_info, injected_media) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
          [data.name || data.siteName, data.location || data.region, data.capacity, data.status || 'Ready', data.client, data.pipelineInfo, JSON.stringify(data.injectedMedia)]
        );
        return jsonResponse(201, { ...res.rows[0], id: res.rows[0].id.toString() });
      }
      if (method === 'DELETE' && id) {
        await client.query('DELETE FROM projects WHERE id = $1', [id]);
        return jsonResponse(200, { success: true });
      }
    }

    if (resource === 'findings') {
      if (method === 'GET') {
        const res = await client.query('SELECT * FROM findings');
        return jsonResponse(200, res.rows.map(r => ({
          ...r, 
          projectId: r.project_id, 
          componentId: r.component_id, 
          deltaT: r.delta_t, 
          visualObservation: r.visual_observation, 
          observationDetails: r.observation_details
        })));
      }
      if (method === 'PUT') {
        const { findings } = JSON.parse(event.body || '{}');
        await client.query('BEGIN');
        try {
          await client.query('DELETE FROM findings'); 
          for (const f of findings) {
            await client.query(
              'INSERT INTO findings (id, project_id, component_id, type, severity, delta_t, action, notes, visual_observation, observation_details, x, y, width, height, color, rotation) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)',
              [f.id, f.projectId, f.componentId, f.type, f.severity, f.deltaT, f.action, f.notes, f.visualObservation, f.observationDetails, f.x, f.y, f.width, f.height, f.color, f.rotation]
            );
          }
          await client.query('COMMIT');
          return jsonResponse(200, { success: true });
        } catch (e) {
          await client.query('ROLLBACK');
          throw e;
        }
      }
    }

    return jsonResponse(404, { error: `Resource '${resource}' not found.` });
  } catch (err: any) {
    return jsonResponse(500, { error: err.message });
  } finally {
    await client.end().catch(() => {});
  }
};