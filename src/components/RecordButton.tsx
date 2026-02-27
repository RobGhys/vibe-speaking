interface RecordButtonProps {
  isRecording: boolean;
  isTranscribing: boolean;
  onStart: () => void;
  onStop: () => void;
}

export default function RecordButton({
  isRecording,
  isTranscribing,
  onStart,
  onStop,
}: RecordButtonProps) {
  const handleClick = () => {
    if (isTranscribing) return;
    if (isRecording) {
      onStop();
    } else {
      onStart();
    }
  };

  let label: string;
  let className = "record-btn";
  if (isTranscribing) {
    label = "Transcribing...";
    className += " transcribing";
  } else if (isRecording) {
    label = "Stop Recording";
    className += " recording";
  } else {
    label = "Start Recording";
  }

  return (
    <button className={className} onClick={handleClick} disabled={isTranscribing}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" x2="12" y1="19" y2="22" />
      </svg>
      <span>{label}</span>
    </button>
  );
}
