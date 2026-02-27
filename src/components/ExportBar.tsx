interface ExportBarProps {
  selectedCount: number;
  onExport: () => void;
}

export default function ExportBar({ selectedCount, onExport }: ExportBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="export-bar">
      <span>
        {selectedCount} note{selectedCount !== 1 ? "s" : ""} selected
      </span>
      <button className="export-btn" onClick={onExport}>
        Export to .txt
      </button>
    </div>
  );
}
