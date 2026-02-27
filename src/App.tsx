import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { save } from "@tauri-apps/plugin-dialog";
import { useAudioRecorder } from "./hooks/useAudioRecorder";
import RecordButton from "./components/RecordButton";
import NotesList from "./components/NotesList";
import ExportBar from "./components/ExportBar";
import type { Note } from "./types";
import "./App.css";

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { isRecording, startRecording, stopRecording } = useAudioRecorder();

  useEffect(() => {
    invoke<Note[]>("get_notes").then(setNotes).catch(console.error);
  }, []);

  const handleStart = useCallback(async () => {
    setError(null);
    try {
      await startRecording();
    } catch (e) {
      setError(`Mic access denied: ${e}`);
    }
  }, [startRecording]);

  const handleStop = useCallback(async () => {
    setError(null);
    try {
      const audioBytes = await stopRecording();
      setIsTranscribing(true);

      const text = await invoke<string>("transcribe", {
        audio: Array.from(audioBytes),
      });

      const note = await invoke<Note>("save_note", { text });
      setNotes((prev) => [...prev, note]);
    } catch (e) {
      setError(`${e}`);
    } finally {
      setIsTranscribing(false);
    }
  }, [stopRecording]);

  const handleDelete = useCallback(async (id: number) => {
    try {
      await invoke("delete_note", { id });
      setNotes((prev) => prev.filter((n) => n.id !== id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (e) {
      setError(`Delete failed: ${e}`);
    }
  }, []);

  const handleToggleSelect = useCallback((id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleExport = useCallback(async () => {
    try {
      const filePath = await save({
        defaultPath: "vibe-notes.txt",
        filters: [{ name: "Text", extensions: ["txt"] }],
      });
      if (!filePath) return;
      await invoke("export_notes", {
        ids: Array.from(selectedIds),
        path: filePath,
      });
      setSelectedIds(new Set());
    } catch (e) {
      setError(`Export failed: ${e}`);
    }
  }, [selectedIds]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Vibe Speaking</h1>
      </header>

      <main className="app-main">
        <RecordButton
          isRecording={isRecording}
          isTranscribing={isTranscribing}
          onStart={handleStart}
          onStop={handleStop}
        />

        {error && <p className="error">{error}</p>}

        <NotesList
          notes={notes}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onDelete={handleDelete}
        />
      </main>

      <ExportBar selectedCount={selectedIds.size} onExport={handleExport} />
    </div>
  );
}
