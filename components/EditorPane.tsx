interface EditorPaneProps {
  value: string;
  onChange: (value: string) => void;
  hidden?: boolean;
}

export function EditorPane({ value, onChange, hidden }: EditorPaneProps) {
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const lines = value.split("\n").length;

  return (
    <section
      id="edit-panel"
      role="tabpanel"
      aria-label="Markdown source"
      className={`${hidden ? "max-md:hidden" : ""} flex min-h-0 flex-1 flex-col bg-neutral-50/50 dark:bg-neutral-950`}
    >
      <div className="pane-heading">
        <span>Markdown</span>
        <span id="document-count" className="font-normal text-neutral-600 dark:text-neutral-400">
          {words} {words === 1 ? "word" : "words"} · {lines} {lines === 1 ? "line" : "lines"}
        </span>
      </div>
      <label htmlFor="markdown-editor" className="sr-only">Markdown editor</label>
      <textarea
        id="markdown-editor"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby="document-count"
        spellCheck="true"
        className="editor-scroll min-h-0 flex-1 resize-none bg-transparent px-5 py-6 font-mono text-[16px] leading-6 text-neutral-800 caret-blue-600 outline-none placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 md:px-8 md:text-[14px] dark:text-neutral-200"
      />
    </section>
  );
}
