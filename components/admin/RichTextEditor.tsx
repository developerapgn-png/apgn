"use client";

import { useEffect, useRef, useState } from "react";
import { Bold, Heading2, Italic, Link, List, ListOrdered } from "lucide-react";
import { plainTextToHtml } from "@/lib/sanitize-html";

const HELPERS: Record<string, { label: string; html: string }[]> = {
  property: [
    {
      label: "Add property overview",
      html: "<h2>About this property</h2><p>Write a short overview of the property, including type, size and current status.</p>",
    },
    {
      label: "Add location notes",
      html: "<h2>Location</h2><p>Mention the sector, nearby road or landmark, and why this location may suit a buyer.</p>",
    },
    {
      label: "Add buyer notes",
      html: "<h2>Good to know</h2><ul><li>Ask for a site visit before you decide.</li><li>Share only verified details with the buyer.</li></ul>",
    },
  ],
  blog: [
    {
      label: "Add article opening",
      html: "<p>Start with the main question a buyer is asking, then explain the answer in simple language.</p>",
    },
    {
      label: "Add checklist",
      html: "<h2>Checklist</h2><ul><li>First point</li><li>Second point</li><li>Third point</li></ul>",
    },
    {
      label: "Add closing line",
      html: "<p>If you want help reviewing a listing, call or WhatsApp Anupam Properties.</p>",
    },
  ],
  project: [
    {
      label: "Add project overview",
      html: "<h2>About this project</h2><p>Describe the project, location and the kind of property available.</p>",
    },
    {
      label: "Add visit note",
      html: "<p>Contact the team to confirm current availability and arrange a site visit.</p>",
    },
  ],
  location: [
    {
      label: "Add location intro",
      html: "<p>Explain what buyers usually look for in this location and how they can enquire.</p>",
    },
  ],
};

export default function RichTextEditor({
  name,
  defaultValue,
  helpKind = "property",
  minHeight = "220px",
}: {
  name: string;
  defaultValue?: string | null;
  helpKind?: keyof typeof HELPERS;
  minHeight?: string;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState(() => plainTextToHtml(defaultValue || ""));

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = html;
    }
    // Load the starting content once. Later edits stay in the editor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function sync() {
    setHtml(editorRef.current?.innerHTML || "");
  }

  function command(cmd: string, value?: string) {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    sync();
  }

  function insertHelp(snippet: string) {
    editorRef.current?.focus();
    document.execCommand("insertHTML", false, snippet);
    sync();
  }

  function addLink() {
    const href = window.prompt("Paste the link URL");
    if (!href) return;
    command("createLink", href);
  }

  return (
    <div className="border border-line bg-white">
      <input type="hidden" name={name} value={html} />
      <div className="flex flex-wrap gap-2 border-b border-line bg-card p-2">
        <EditorButton label="Bold" icon={Bold} onClick={() => command("bold")} />
        <EditorButton label="Italic" icon={Italic} onClick={() => command("italic")} />
        <EditorButton label="Heading" icon={Heading2} onClick={() => command("formatBlock", "h2")} />
        <EditorButton label="Bullet list" icon={List} onClick={() => command("insertUnorderedList")} />
        <EditorButton label="Numbered list" icon={ListOrdered} onClick={() => command("insertOrderedList")} />
        <EditorButton label="Add link" icon={Link} onClick={addLink} />
      </div>
      <div
        ref={editorRef}
        className="rich-editor px-3 py-3 text-sm leading-7 outline-none"
        style={{ minHeight }}
        contentEditable
        role="textbox"
        aria-label="Text editor"
        onInput={sync}
        suppressContentEditableWarning
      />
      <div className="border-t border-line bg-card p-3">
        <p className="text-xs font-medium text-muted">Need help writing? Insert a starting draft, then edit it.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(HELPERS[helpKind] || []).map((item) => (
            <button
              key={item.label}
              className="btn btn-outline min-h-9 px-3 py-1 text-xs"
              type="button"
              onClick={() => insertHelp(item.html)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function EditorButton({
  label,
  icon: Icon,
  onClick,
}: {
  label: string;
  icon: typeof Bold;
  onClick: () => void;
}) {
  return (
    <button className="btn btn-outline min-h-9 gap-1.5 px-3 py-1 text-xs" type="button" onClick={onClick}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </button>
  );
}
