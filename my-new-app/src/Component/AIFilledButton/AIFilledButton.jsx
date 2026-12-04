function AIFilledButton({
  fieldKey,
  loadingField,
  canUndo,
  onSuggest,
  onUndo,
}) {
  const isLoading = loadingField === fieldKey;

  return (
    <div className="d-flex align-items-center gap-1">
      {canUndo && (
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary py-0 px-2"
          onClick={onUndo}
          title="Undo AI edit"
        >
          ↩ Undo
        </button>
      )}

      <button
        type="button"
        className="btn btn-sm btn-outline-primary py-0 px-2"
        disabled={isLoading}
        onClick={onSuggest}
      >
        {isLoading ? "Thinking..." : "✨ AI Assist"}
      </button>
    </div>
  );
}

export default AIFilledButton;