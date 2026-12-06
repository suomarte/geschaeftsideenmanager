import { cors } from 'hono/cors';
import { Context, Hono } from 'hono';

type IdeaStatus = 'Geistesblitz' | 'Ideenreifung' | 'Umsetzung' | 'Verwirklicht';

type Idea = {
  id: string;
  title: string;
  description: string;
  notes: string;
  status: IdeaStatus;
  created_at: string;
  updated_at: string;
};

type Bindings = {
  DB: D1Database;
  ASSETS?: Fetcher;
  STAGING_AUTH_REQUIRED?: string;
  STAGING_PASSWORD?: string;
};

type AppContext = Context<{ Bindings: Bindings }>;

const STATUSES: readonly IdeaStatus[] = [
  'Geistesblitz',
  'Ideenreifung',
  'Umsetzung',
  'Verwirklicht',
];

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', async (context, next) => {
  if (context.env.STAGING_AUTH_REQUIRED !== 'true') {
    await next();
    return;
  }

  if (!context.env.STAGING_PASSWORD) {
    return context.json({ error: 'Der Staging-Zugang ist nicht konfiguriert.' }, 500);
  }

  if (!isAuthorized(context.req.raw, context.env.STAGING_PASSWORD)) {
    return new Response('Authentifizierung erforderlich.', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="Geschaeftsideenmanager Staging", charset="UTF-8"',
      },
    });
  }

  await next();
});

app.use('/api/*', cors());

app.get('/api/ideas', async (context) => {
  const { results } = await context.env.DB.prepare(
    'SELECT * FROM ideas ORDER BY created_at DESC',
  ).all<Idea>();

  return context.json(results);
});

app.get('/api/ideas/:id', async (context) => {
  const idea = await context.env.DB.prepare('SELECT * FROM ideas WHERE id = ?')
    .bind(context.req.param('id'))
    .first<Idea>();

  if (!idea) {
    return context.json({ error: 'Idee nicht gefunden.' }, 404);
  }

  return context.json(idea);
});

app.post('/api/ideas', async (context) => {
  const input = await parseIdeaInput(context);
  if (!input.success) {
    return context.json({ error: input.error }, 400);
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  await context.env.DB.prepare(
    `INSERT INTO ideas (id, title, description, notes, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      id,
      input.value.title,
      input.value.description,
      input.value.notes,
      input.value.status,
      now,
      now,
    )
    .run();

  const idea = await context.env.DB.prepare('SELECT * FROM ideas WHERE id = ?')
    .bind(id)
    .first<Idea>();

  if (!idea) {
    return context.json({ error: 'Idee konnte nicht geladen werden.' }, 500);
  }

  return context.json(idea, 201);
});

app.patch('/api/ideas/:id', async (context) => {
  const input = await parseIdeaInput(context);
  if (!input.success) {
    return context.json({ error: input.error }, 400);
  }

  const now = new Date().toISOString();
  const result = await context.env.DB.prepare(
    `UPDATE ideas
     SET title = ?, description = ?, notes = ?, status = ?, updated_at = ?
     WHERE id = ?`,
  )
    .bind(
      input.value.title,
      input.value.description,
      input.value.notes,
      input.value.status,
      now,
      context.req.param('id'),
    )
    .run();

  if (!result.meta.changes) {
    return context.json({ error: 'Idee nicht gefunden.' }, 404);
  }

  const idea = await context.env.DB.prepare('SELECT * FROM ideas WHERE id = ?')
    .bind(context.req.param('id'))
    .first<Idea>();

  if (!idea) {
    return context.json({ error: 'Idee konnte nicht geladen werden.' }, 500);
  }

  return context.json(idea);
});

app.delete('/api/ideas/:id', async (context) => {
  const result = await context.env.DB.prepare('DELETE FROM ideas WHERE id = ?')
    .bind(context.req.param('id'))
    .run();

  if (!result.meta.changes) {
    return context.json({ error: 'Idee nicht gefunden.' }, 404);
  }

  return context.body(null, 204);
});

app.notFound((context) => {
  if (context.env.ASSETS) {
    return context.env.ASSETS.fetch(context.req.raw);
  }

  return context.json({ error: 'Route nicht gefunden.' }, 404);
});

export default app;

function isAuthorized(request: Request, password: string): boolean {
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Basic ')) {
    return false;
  }

  try {
    const credentials = atob(authorization.slice('Basic '.length));
    const separatorIndex = credentials.indexOf(':');
    return (
      separatorIndex > 0 &&
      credentials.slice(0, separatorIndex) === 'staging' &&
      credentials.slice(separatorIndex + 1) === password
    );
  } catch {
    return false;
  }
}

async function parseIdeaInput(context: AppContext): Promise<
  | {
      success: true;
      value: { title: string; description: string; notes: string; status: IdeaStatus };
    }
  | { success: false; error: string }
> {
  let body: unknown;
  try {
    body = await context.req.json();
  } catch {
    return { success: false, error: 'Die Anfrage muss gültiges JSON enthalten.' };
  }

  if (!body || typeof body !== 'object') {
    return { success: false, error: 'Die Anfrage muss ein Objekt enthalten.' };
  }

  const input = body as Record<string, unknown>;
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const description = typeof input.description === 'string' ? input.description.trim() : '';
  const notes = typeof input.notes === 'string' ? input.notes.trim() : '';
  const status = input.status ?? 'Geistesblitz';

  if (!title) {
    return { success: false, error: 'Ein Titel ist erforderlich.' };
  }

  if (typeof status !== 'string' || !STATUSES.includes(status as IdeaStatus)) {
    return { success: false, error: 'Der Status ist ungültig.' };
  }

  return {
    success: true,
    value: { title, description, notes, status: status as IdeaStatus },
  };
}
