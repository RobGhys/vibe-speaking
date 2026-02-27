import type { Note } from "../types";

interface NotesListProps {
  notes: Note[];
  selectedIds: Set<number>;
  onToggleSelect: (id: number) => void;
  onDelete: (id: number) => void;
}

export default function NotesList({
  notes,
  selectedIds,
  onToggleSelect,
  onDelete,
}: NotesListProps) {
  if (notes.length === 0) {
    return <p className="empty-state">No notes yet. Record something!</p>;
  }

  return (
    <div className="notes-list">
      {notes.map((note) => (
        <div key={note.id} className="note-card">
          <label className="note-checkbox">
            <input
              type="checkbox"
              checked={selectedIds.has(note.id)}
              onChange={() => onToggleSelect(note.id)}
            />
          </label>
          <div className="note-content">
            <p className="note-text">{note.text}</p>
            <time className="note-time">
              {new Date(note.created_at).toLocaleString()}
            </time>
          </div>
          <button className="note-delete" onClick={() => onDelete(note.id)} title="Delete note">
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}
