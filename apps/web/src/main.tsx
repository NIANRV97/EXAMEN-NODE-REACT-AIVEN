import React, { FormEvent, useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';

type ActivityStatus = 'Initiated' | 'inProcess' | 'finished';

type Activity = {
  id: number;
  userId: number;
  activity: string;
  status: ActivityStatus;
  date: string;
};

type ActivityFormState = {
  activity: string;
  status: ActivityStatus;
};

type ModalMode = 'create' | 'edit';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
const DEFAULT_USER_ID = 1;
const STATUS_OPTIONS: ActivityStatus[] = ['Initiated', 'inProcess', 'finished'];
const EMPTY_FORM: ActivityFormState = {
  activity: '',
  status: 'Initiated',
};

function App() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [message, setMessage] = useState('');
  const [messageKind, setMessageKind] = useState<'info' | 'error' | 'success'>('info');
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [form, setForm] = useState<ActivityFormState>(EMPTY_FORM);

  function flash(text: string, kind: 'info' | 'error' | 'success' = 'info') {
    setMessage(text);
    setMessageKind(kind);
  }

  async function readError(response: Response, fallback: string) {
    const error = await response.json().catch(() => null);
    if (error && typeof error.message === 'string') {
      return error.message;
    }

    return fallback;
  }

  async function loadActivities() {
    const response = await fetch(`${API_URL}/activities`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as Activity[];
    setActivities(data);
  }

  function openCreateModal() {
    setForm(EMPTY_FORM);
    setSelectedActivity(null);
    setModalMode('create');
    flash('');
  }

  function openEditModal(item: Activity) {
    setForm({
      activity: item.activity,
      status: item.status,
    });
    setSelectedActivity(item);
    setModalMode('edit');
    flash('');
  }

  function closeModal() {
    if (saving) return;
    setModalMode(null);
    setSelectedActivity(null);
  }

  function updateFormField<K extends keyof ActivityFormState>(
    field: K,
    value: ActivityFormState[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!modalMode) return;

    const activity = form.activity.trim();

    if (activity.length < 3) {
      flash('Activity debe tener al menos 3 caracteres', 'error');
      return;
    }

    const isEdit = modalMode === 'edit';
    const url =
      isEdit && selectedActivity
        ? `${API_URL}/activities/${selectedActivity.id}`
        : `${API_URL}/activities`;

    setSaving(true);
    flash('');

    try {
      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedActivity?.userId ?? DEFAULT_USER_ID,
          activity,
          status: form.status,
        }),
      });

      if (!response.ok) {
        const fallback = isEdit
          ? `Error al actualizar (HTTP ${response.status})`
          : `Error al registrar (HTTP ${response.status})`;
        flash(await readError(response, fallback), 'error');
        return;
      }

      await loadActivities();
      setModalMode(null);
      setSelectedActivity(null);
      flash(isEdit ? 'Actividad actualizada correctamente' : 'Actividad registrada correctamente', 'success');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const ok = window.confirm(`¿Eliminar la actividad #${id}? Esta accion no se puede deshacer.`);
    if (!ok) return;

    setDeletingId(id);
    flash('');

    try {
      const response = await fetch(`${API_URL}/activities/${id}`, {
        method: 'DELETE',
      });

      if (response.status === 404) {
        flash(`La actividad #${id} ya no existe`, 'error');
      } else if (!response.ok) {
        flash(await readError(response, `Error al eliminar (HTTP ${response.status})`), 'error');
      } else {
        flash(`Actividad #${id} eliminada`, 'success');
      }

      await loadActivities();
    } finally {
      setDeletingId(null);
    }
  }

  useEffect(() => {
    loadActivities().catch(() => flash('No se pudo conectar con la API', 'error'));
  }, []);

  return (
    <main className="page">
      <section className="panel">
        <div className="list-header">
          <div>
            <h1>Actividades</h1>
            <p className="muted">{activities.length} registros encontrados</p>
          </div>

          <button type="button" onClick={openCreateModal}>
            Nueva actividad
          </button>
        </div>

        {message && <p className={`message message-${messageKind}`}>{message}</p>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Id</th>
                <th>UserId</th>
                <th>Activity</th>
                <th>Status</th>
                <th>Date</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {activities.length === 0 && (
                <tr>
                  <td colSpan={6} className="muted center">
                    Sin actividades registradas.
                  </td>
                </tr>
              )}
              {activities.map((item) => (
                <tr key={item.id} className={deletingId === item.id ? 'row-muted' : undefined}>
                  <td>{item.id}</td>
                  <td>{item.userId}</td>
                  <td className="activity-cell">{item.activity}</td>
                  <td>
                    <span className={`status-pill status-${item.status}`}>{item.status}</span>
                  </td>
                  <td>{new Date(item.date).toLocaleString()}</td>
                  <td className="actions-cell">
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => openEditModal(item)}
                      disabled={deletingId === item.id || saving}
                      aria-label={`Editar actividad ${item.id}`}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn-danger btn-sm"
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id || saving}
                      aria-label={`Eliminar actividad ${item.id}`}
                    >
                      {deletingId === item.id ? 'Eliminando...' : 'Eliminar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {modalMode && (
        <ActivityFormModal
          mode={modalMode}
          form={form}
          saving={saving}
          onClose={closeModal}
          onSubmit={handleSubmit}
          onFieldChange={updateFormField}
        />
      )}
    </main>
  );
}

type ActivityFormModalProps = {
  mode: ModalMode;
  form: ActivityFormState;
  saving: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onFieldChange: <K extends keyof ActivityFormState>(
    field: K,
    value: ActivityFormState[K],
  ) => void;
};

function ActivityFormModal({
  mode,
  form,
  saving,
  onClose,
  onSubmit,
  onFieldChange,
}: ActivityFormModalProps) {
  const title = mode === 'create' ? 'Nueva actividad' : 'Editar actividad';

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <form onSubmit={onSubmit} className="form">
          <div className="modal-header">
            <h2 id="activity-modal-title">{title}</h2>
            <button
              type="button"
              className="btn-icon"
              onClick={onClose}
              disabled={saving}
              aria-label="Cerrar modal"
            >
              X
            </button>
          </div>

          <label>
            Activity
            <input
              value={form.activity}
              onChange={(event) => onFieldChange('activity', event.target.value)}
              placeholder="Ejemplo: Login del usuario"
              maxLength={255}
              disabled={saving}
              required
            />
          </label>

          <label>
            Status
            <select
              value={form.status}
              onChange={(event) =>
                onFieldChange('status', event.target.value as ActivityStatus)
              }
              disabled={saving}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" className="btn-success" disabled={saving}>
              {saving ? 'Guardando...' : mode === 'create' ? 'Registrar' : 'Actualizar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
