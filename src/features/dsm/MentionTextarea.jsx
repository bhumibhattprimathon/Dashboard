import React, { useState, useRef } from "react";
import { AtSign } from "lucide-react";

/* helper: render note text with @mentions highlighted */
export const renderNoteWithMentions = (text, allUsers) => {
  if (!text) return null;
  const parts = text.split(/(@\w+(?:\s\w+)?)/g);
  return parts.map((part, i) => {
    if (part.startsWith("@")) {
      const nameQuery = part.slice(1).toLowerCase();
      const matched = allUsers.find((u) => u.name.toLowerCase() === nameQuery || u.name.toLowerCase().split(" ")[0] === nameQuery);
      return (
        <span key={i} className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded text-[11px] font-medium"
          style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>
          <AtSign size={10} />{part.slice(1)}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

/* Mention dropdown for textarea */
const MentionTextarea = ({ value, onChange, placeholder, rows, className, style, allUsers, readOnly }) => {
  const [mentionQuery, setMentionQuery] = useState("");
  const [showMentions, setShowMentions] = useState(false);
  const [mentionPos, setMentionPos] = useState(0);
  const textareaRef = useRef(null);

  const handleChange = (e) => {
    const val = e.target.value;
    onChange(val);

    // detect @mention
    const cursorPos = e.target.selectionStart;
    const textBeforeCursor = val.slice(0, cursorPos);
    const atMatch = textBeforeCursor.match(/@(\w*)$/);
    if (atMatch) {
      setMentionQuery(atMatch[1].toLowerCase());
      setMentionPos(cursorPos);
      setShowMentions(true);
    } else {
      setShowMentions(false);
    }
  };

  const insertMention = (user) => {
    const before = value.slice(0, mentionPos);
    const atIdx = before.lastIndexOf("@");
    const after = value.slice(mentionPos);
    const firstName = user.name.split(" ")[0].toLowerCase();
    const newVal = before.slice(0, atIdx) + "@" + firstName + " " + after;
    onChange(newVal);
    setShowMentions(false);
    textareaRef.current?.focus();
  };

  const filteredUsers = allUsers.filter((u) =>
    !mentionQuery || u.name.toLowerCase().includes(mentionQuery) || u.name.split(" ")[0].toLowerCase().startsWith(mentionQuery)
  );

  if (readOnly) {
    return (
      <div className={className} style={{ ...style, minHeight: rows * 24, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
        {renderNoteWithMentions(value, allUsers) || <span style={{ color: "var(--muted)" }}>—</span>}
      </div>
    );
  }

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onBlur={() => setTimeout(() => setShowMentions(false), 200)}
        placeholder={placeholder}
        rows={rows}
        className={className}
        style={style}
      />
      {showMentions && filteredUsers.length > 0 && (
        <div className="absolute z-30 left-0 mt-1 w-48 rounded-lg border shadow-lg overflow-hidden"
          style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
          {filteredUsers.slice(0, 6).map((u) => (
            <button key={u.email} onMouseDown={(e) => { e.preventDefault(); insertMention(u); }}
              className="w-full px-3 py-2 text-left text-[12px] hover:bg-[var(--surface-2)] flex items-center gap-2 transition"
              style={{ color: "var(--ink)" }}>
              <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold text-white shrink-0"
                style={{ background: "var(--accent)" }}>
                {u.name.charAt(0).toUpperCase()}
              </span>
              <span className="truncate">{u.name}</span>
              <span className="text-[10px] ml-auto" style={{ color: "var(--muted)" }}>{u.role === "admin" ? "Lead" : "Member"}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default MentionTextarea;
