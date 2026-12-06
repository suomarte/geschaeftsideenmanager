import { FormEvent, useEffect, useState } from 'react';

const STATUSES = ['Geistesblitz', 'Ideenreifung', 'Umsetzung', 'Verwirklicht'] as const;
type IdeaStatus = (typeof STATUSES)[number];

type Idea = {
  id: string;
  title: string;
  description: string;
  notes: string;
  status: IdeaStatus;
  created_at: string;
  updated_at: string;
};

type IdeaForm = Pick<Idea, 'title' | 'description' | 'notes' | 'status'>;

const emptyForm: IdeaForm = {
  title: '',
  description: '',
  notes: '',
  status: 'Geistesblitz',
};

export default function App() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [form, setForm] = useState<IdeaForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    void loadIdeas();
  }, []);

  async function loadIdeas() {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/ideas');
      if (!response.ok) {
        throw new Error('Die Ideen konnten nicht geladen werden.');
      }

      setIdeas((await response.json()) as Idea[]);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unbekannter Ladefehler.');
    } finally {
      setIsLoading(false);
    }
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setIsFormOpen(true);
  }

  function openEditForm(idea: Idea) {
    setEditingId(idea.id);
    setForm({
      title: idea.title,
      description: idea.description,
      notes: idea.notes,
      status: idea.status,
    });
    setError('');
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function saveIdea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    try {
      const response = await fetch(editingId ? `/api/ideas/${editingId}` : '/api/ideas', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? 'Die Idee konnte nicht gespeichert werden.');
      }

      const savedIdea = (await response.json()) as Idea;
      setIdeas((currentIdeas) =>
        editingId
          ? currentIdeas.map((idea) => (idea.id === savedIdea.id ? savedIdea : idea))
          : [savedIdea, ...currentIdeas],
      );
      closeForm();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unbekannter Speicherfehler.');
    }
  }

  async function changeStatus(idea: Idea, status: IdeaStatus) {
    try {
      const response = await fetch(`/api/ideas/${idea.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...idea, status }),
      });

      if (!response.ok) {
        throw new Error('Der Status konnte nicht geändert werden.');
      }

      const updatedIdea = (await response.json()) as Idea;
      setIdeas((currentIdeas) =>
        currentIdeas.map((currentIdea) =>
          currentIdea.id === updatedIdea.id ? updatedIdea : currentIdea,
        ),
      );
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unbekannter Statusfehler.');
    }
  }

  async function deleteIdea(idea: Idea) {
    if (!window.confirm(`„${idea.title}“ wirklich dauerhaft löschen?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/ideas/${idea.id}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error('Die Idee konnte nicht gelöscht werden.');
      }

      setIdeas((currentIdeas) => currentIdeas.filter((currentIdea) => currentIdea.id !== idea.id));
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unbekannter Löschfehler.');
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Dein Ideenraum</p>
          <h1>Geschäftsideen</h1>
        </div>
        <button className="primary-button header-action" onClick={openCreateForm}>
          <span aria-hidden="true">+</span> Neue Idee
        </button>
      </header>

      <section className="intro-card" aria-label="Einführung">
        <span className="intro-icon" aria-hidden="true">
          ✦
        </span>
        <div>
          <strong>Halte deinen Geistesblitz fest.</strong>
          <p>Lass aus ersten Gedanken Schritt für Schritt tragfähige Ideen werden.</p>
        </div>
      </section>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      <section className="ideas-section" aria-labelledby="ideas-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Übersicht</p>
            <h2 id="ideas-heading">
              Deine Ideen <span>{ideas.length}</span>
            </h2>
          </div>
        </div>

        {isLoading ? (
          <p className="empty-state">Ideen werden geladen ...</p>
        ) : ideas.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">
              ✧
            </span>
            <h3>Noch keine Ideen</h3>
            <p>Der nächste gute Gedanke ist vielleicht schon unterwegs.</p>
            <button className="secondary-button" onClick={openCreateForm}>
              Erste Idee anlegen
            </button>
          </div>
        ) : (
          <div className="idea-list">
            {ideas.map((idea) => (
              <article className="idea-card" key={idea.id}>
                <div className="idea-card-topline">
                  <span
                    className={`status-dot status-${statusClass(idea.status)}`}
                    aria-hidden="true"
                  />
                  <select
                    className="status-select"
                    aria-label={`Status von ${idea.title}`}
                    value={idea.status}
                    onChange={(event) => void changeStatus(idea, event.target.value as IdeaStatus)}
                  >
                    {STATUSES.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                  <time dateTime={idea.updated_at}>{formatDate(idea.updated_at)}</time>
                </div>
                <h3>{idea.title}</h3>
                {idea.description && <p className="idea-description">{idea.description}</p>}
                {idea.notes && <p className="idea-notes">{idea.notes}</p>}
                <div className="idea-actions">
                  <button className="text-button" onClick={() => openEditForm(idea)}>
                    Bearbeiten
                  </button>
                  <button
                    className="text-button danger-button"
                    onClick={() => void deleteIdea(idea)}
                  >
                    Löschen
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {isFormOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) closeForm();
          }}
        >
          <section
            className="form-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="form-title"
          >
            <div className="form-header">
              <div>
                <p className="eyebrow">{editingId ? 'Idee bearbeiten' : 'Neue Idee'}</p>
                <h2 id="form-title">{editingId ? 'Idee weiterdenken' : 'Was schwebt dir vor?'}</h2>
              </div>
              <button className="close-button" onClick={closeForm} aria-label="Formular schließen">
                ×
              </button>
            </div>
            <form onSubmit={saveIdea}>
              <label>
                Titel
                <input
                  required
                  autoFocus
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="Wie heißt deine Idee?"
                />
              </label>
              <label>
                Beschreibung
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  placeholder="Worum geht es?"
                />
              </label>
              <label>
                Notizen
                <textarea
                  rows={4}
                  value={form.notes}
                  onChange={(event) => setForm({ ...form, notes: event.target.value })}
                  placeholder="Gedanken, Fragen oder Beobachtungen"
                />
              </label>
              <label>
                Status
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({ ...form, status: event.target.value as IdeaStatus })
                  }
                >
                  {STATUSES.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>
              <div className="form-actions">
                <button type="button" className="secondary-button" onClick={closeForm}>
                  Abbrechen
                </button>
                <button type="submit" className="primary-button">
                  Speichern
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: 'short' }).format(
    new Date(value),
  );
}

function statusClass(status: IdeaStatus) {
  return status.toLowerCase().replaceAll(' ', '-');
}
