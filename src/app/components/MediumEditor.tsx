"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import { useEffect, useRef, useState, useCallback } from "react";
import {
  Bold,
  Italic,
  UnderlineIcon,
  Link2,
  Image as ImageIcon,
  List,
  ListOrdered,
  Quote,
  Minus,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading2,
  Heading3,
  X,
  UploadCloud,
  Check,
} from "lucide-react";

interface MediumEditorProps {
  content: string;
  onChange: (htmlContent: string) => void;
  onImageUpload?: (file: File) => Promise<string>;
}

export default function MediumEditor({ content, onChange, onImageUpload }: MediumEditorProps) {
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [showImageMenu, setShowImageMenu] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const linkInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "rounded-xl max-w-full mx-auto my-6 block shadow-md",
        },
        allowBase64: false,
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-sky-600 underline hover:text-sky-800 cursor-pointer",
          rel: "noopener noreferrer",
        },
      }),
      Placeholder.configure({
        placeholder: "Start writing your article here… Select text to format it, or click the + below to add an image.",
        emptyEditorClass: "is-editor-empty",
      }),
      Underline,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content: content || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-lg max-w-none focus:outline-none min-h-[400px] font-serif text-slate-800 leading-relaxed",
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Sync content from outside (e.g. template load)
  useEffect(() => {
    if (!editor) return;
    const currentHTML = editor.getHTML();
    if (content !== currentHTML && content !== undefined) {
      editor.commands.setContent(content || "", { emitUpdate: false });
    }
  }, [content, editor]);

  const setLink = useCallback(() => {
    if (!editor) return;
    const url = linkUrl.trim();
    if (!url) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setShowLinkInput(false);
      return;
    }
    const finalUrl = url.startsWith("http") || url.startsWith("/") ? url : `https://${url}`;
    editor.chain().focus().setLink({ href: finalUrl }).run();
    setShowLinkInput(false);
    setLinkUrl("");
  }, [editor, linkUrl]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImageUpload || !editor) return;
    setUploadingImage(true);
    try {
      const url = await onImageUpload(file);
      editor.chain().focus().setImage({ src: url, alt: file.name.replace(/\.[^.]+$/, "") }).run();
      // Insert a paragraph after image so user can keep typing
      editor.chain().focus().createParagraphNear().run();
    } catch {
      // silent
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const insertImageByUrl = () => {
    if (!editor || !imageUrl.trim()) return;
    editor.chain().focus().setImage({ src: imageUrl.trim(), alt: "Image" }).run();
    editor.chain().focus().createParagraphNear().run();
    setImageUrl("");
    setShowImageMenu(false);
  };

  if (!editor) return null;

  return (
    <div className="relative">
      {/* Floating Bubble Toolbar — appears on text selection */}
      <BubbleMenu
        editor={editor}
        options={{ placement: "top" }}
        shouldShow={({ state }) => {
          const { from, to } = state.selection;
          if (showLinkInput) return false;
          return from !== to;
        }}
      >
        <div className="flex items-center gap-0.5 bg-[#1a1a1a] text-white rounded-lg shadow-xl px-1.5 py-1 border border-slate-700">
          <ToolBtn
            active={editor.isActive("bold")}
            onClick={() => editor.chain().focus().toggleBold().run()}
            title="Bold (Ctrl+B)"
          >
            <Bold size={14} />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive("italic")}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title="Italic (Ctrl+I)"
          >
            <Italic size={14} />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive("underline")}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            title="Underline"
          >
            <UnderlineIcon size={14} />
          </ToolBtn>

          <div className="w-px h-5 bg-slate-600 mx-1" />

          <ToolBtn
            active={editor.isActive("heading", { level: 2 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            title="Heading 2"
          >
            <Heading2 size={14} />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive("heading", { level: 3 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            title="Heading 3"
          >
            <Heading3 size={14} />
          </ToolBtn>

          <div className="w-px h-5 bg-slate-600 mx-1" />

          <ToolBtn
            active={editor.isActive("bulletList")}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            title="Bullet List"
          >
            <List size={14} />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive("orderedList")}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            title="Numbered List"
          >
            <ListOrdered size={14} />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive("blockquote")}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            title="Quote"
          >
            <Quote size={14} />
          </ToolBtn>

          <div className="w-px h-5 bg-slate-600 mx-1" />

          <ToolBtn
            active={editor.isActive("textAlign", { textAlign: "left" })}
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
            title="Align Left"
          >
            <AlignLeft size={14} />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive("textAlign", { textAlign: "center" })}
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
            title="Align Center"
          >
            <AlignCenter size={14} />
          </ToolBtn>
          <ToolBtn
            active={editor.isActive("textAlign", { textAlign: "right" })}
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
            title="Align Right"
          >
            <AlignRight size={14} />
          </ToolBtn>

          <div className="w-px h-5 bg-slate-600 mx-1" />

          {/* Link button */}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              const existing = editor.getAttributes("link").href;
              setLinkUrl(existing || "");
              setShowLinkInput(true);
            }}
            className={`p-1.5 rounded hover:bg-slate-700 transition-colors ${
              editor.isActive("link") ? "text-sky-400" : "text-white"
            }`}
            title="Add / Edit Link"
          >
            <Link2 size={14} />
          </button>
        </div>
      </BubbleMenu>

      {/* Inline Link Input (shown instead of bubble when setting link) */}
      {showLinkInput && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl p-5 w-full max-w-sm border border-sky-100">
            <p className="text-xs font-bold text-slate-700 mb-2">Insert / Edit Link</p>
            <input
              ref={linkInputRef}
              autoFocus
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setLink();
                if (e.key === "Escape") setShowLinkInput(false);
              }}
              placeholder="https://... or /blog/article-slug"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 mb-3"
            />
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowLinkInput(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              {editor.isActive("link") && (
                <button
                  type="button"
                  onClick={() => {
                    editor.chain().focus().unsetLink().run();
                    setShowLinkInput(false);
                  }}
                  className="px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200"
                >
                  Remove Link
                </button>
              )}
              <button
                type="button"
                onClick={setLink}
                className="px-3 py-1.5 text-xs font-bold bg-sky-600 text-white rounded-lg hover:bg-sky-700 flex items-center gap-1"
              >
                <Check size={12} /> Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Editor Area */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Fixed top toolbar for quick access */}
        <div className="border-b border-slate-100 px-4 py-2 flex items-center gap-1 flex-wrap bg-slate-50">
          <span className="text-[10px] text-slate-400 uppercase tracking-widest mr-2 font-semibold">Format:</span>
          <SmallBtn
            active={editor.isActive("bold")}
            onClick={() => editor.chain().focus().toggleBold().run()}
            title="Bold"
          >
            <Bold size={13} />
          </SmallBtn>
          <SmallBtn
            active={editor.isActive("italic")}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title="Italic"
          >
            <Italic size={13} />
          </SmallBtn>
          <SmallBtn
            active={editor.isActive("underline")}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            title="Underline"
          >
            <UnderlineIcon size={13} />
          </SmallBtn>
          <SmallBtn
            active={editor.isActive("heading", { level: 2 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            title="Heading H2"
          >
            <span className="font-bold text-[11px]">H2</span>
          </SmallBtn>
          <SmallBtn
            active={editor.isActive("heading", { level: 3 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            title="Heading H3"
          >
            <span className="font-bold text-[11px]">H3</span>
          </SmallBtn>
          <SmallBtn
            active={editor.isActive("bulletList")}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            title="Bullet List"
          >
            <List size={13} />
          </SmallBtn>
          <SmallBtn
            active={editor.isActive("orderedList")}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            title="Numbered List"
          >
            <ListOrdered size={13} />
          </SmallBtn>
          <SmallBtn
            active={editor.isActive("blockquote")}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            title="Blockquote"
          >
            <Quote size={13} />
          </SmallBtn>
          <SmallBtn
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            title="Horizontal Divider"
          >
            <Minus size={13} />
          </SmallBtn>
          <SmallBtn
            active={editor.isActive("link")}
            onClick={() => {
              const existing = editor.getAttributes("link").href;
              setLinkUrl(existing || "");
              setShowLinkInput(true);
            }}
            title="Insert Link"
          >
            <Link2 size={13} />
          </SmallBtn>

          <div className="w-px h-5 bg-slate-200 mx-1" />

          {/* Image upload button */}
          <button
            type="button"
            onClick={() => setShowImageMenu((v) => !v)}
            title="Insert Image"
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
              showImageMenu
                ? "bg-sky-100 text-sky-700 border border-sky-200"
                : "text-slate-600 hover:bg-slate-100 border border-transparent"
            }`}
          >
            <ImageIcon size={13} /> Image
          </button>
        </div>

        {/* Image insert panel */}
        {showImageMenu && (
          <div className="border-b border-slate-100 bg-sky-50/60 px-4 py-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            {/* Upload from device */}
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
                className="flex items-center gap-1.5 text-xs font-semibold bg-sky-600 text-white px-3 py-1.5 rounded-lg hover:bg-sky-700 disabled:opacity-60 transition-colors"
              >
                {uploadingImage ? (
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <UploadCloud size={13} />
                )}
                {uploadingImage ? "Uploading…" : "Upload from device"}
              </button>
            </div>

            <span className="text-xs text-slate-400 hidden sm:block">or</span>

            {/* Paste image URL */}
            <div className="flex items-center gap-2 flex-1">
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    insertImageByUrl();
                  }
                }}
                placeholder="Paste image URL and press Enter"
                className="text-xs px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-400 bg-white w-full sm:w-72"
              />
              <button
                type="button"
                onClick={insertImageByUrl}
                className="text-xs font-semibold bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700"
              >
                Insert
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowImageMenu(false)}
              className="text-slate-400 hover:text-slate-600 ml-auto"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* The actual editor content area */}
        <EditorContent
          editor={editor}
          className="px-6 sm:px-10 py-6 min-h-[420px] cursor-text"
        />

        {/* Continuous bottom toolbar for style, size, image & hyperlink */}
        <div className="border-t border-slate-100 px-4 py-2.5 flex items-center justify-between gap-2 flex-wrap bg-slate-50/80">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider mr-1 font-semibold">
              Add / Style:
            </span>
            <SmallBtn
              active={editor.isActive("heading", { level: 2 })}
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              title="Large Heading (H2)"
            >
              <span className="font-bold text-[11px]">H2</span>
            </SmallBtn>
            <SmallBtn
              active={editor.isActive("heading", { level: 3 })}
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              title="Subheading (H3)"
            >
              <span className="font-bold text-[11px]">H3</span>
            </SmallBtn>
            <SmallBtn
              active={editor.isActive("bold")}
              onClick={() => editor.chain().focus().toggleBold().run()}
              title="Bold"
            >
              <Bold size={13} />
            </SmallBtn>
            <SmallBtn
              active={editor.isActive("italic")}
              onClick={() => editor.chain().focus().toggleItalic().run()}
              title="Italic"
            >
              <Italic size={13} />
            </SmallBtn>
            <SmallBtn
              active={editor.isActive("bulletList")}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              title="Bullet List"
            >
              <List size={13} />
            </SmallBtn>
            <SmallBtn
              active={editor.isActive("blockquote")}
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              title="Quote"
            >
              <Quote size={13} />
            </SmallBtn>
            <SmallBtn
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
              title="Section Divider"
            >
              <Minus size={13} />
            </SmallBtn>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const existing = editor.getAttributes("link").href;
                setLinkUrl(existing || "");
                setShowLinkInput(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors"
            >
              <Link2 size={12} /> + Hyperlink
            </button>
            <button
              type="button"
              onClick={() => setShowImageMenu((v) => !v)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 transition-colors"
            >
              <ImageIcon size={12} /> + Image
            </button>
          </div>
        </div>
      </div>

      {/* Hidden file input for accessibility */}
      <style>{`
        .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #9ca3af;
          pointer-events: none;
          height: 0;
          font-style: italic;
        }

        .ProseMirror {
          font-family: 'Georgia', 'Times New Roman', serif;
        }

        .ProseMirror h1 {
          font-size: 2rem;
          font-weight: 800;
          margin-bottom: 0.5em;
          color: #0f172a;
          font-family: system-ui, -apple-system, sans-serif;
          line-height: 1.2;
        }

        .ProseMirror h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-top: 1.5em;
          margin-bottom: 0.5em;
          color: #1e3a5f;
          font-family: system-ui, -apple-system, sans-serif;
          border-bottom: 2px solid #e0f2fe;
          padding-bottom: 0.25em;
        }

        .ProseMirror h3 {
          font-size: 1.2rem;
          font-weight: 700;
          margin-top: 1.2em;
          margin-bottom: 0.4em;
          color: #334155;
          font-family: system-ui, -apple-system, sans-serif;
        }

        .ProseMirror p {
          margin-bottom: 1em;
          line-height: 1.8;
          color: #334155;
        }

        .ProseMirror strong {
          font-weight: 700;
          color: #0f172a;
        }

        .ProseMirror em {
          font-style: italic;
          color: #475569;
        }

        .ProseMirror ul {
          list-style-type: disc;
          padding-left: 1.5em;
          margin-bottom: 1em;
        }

        .ProseMirror ol {
          list-style-type: decimal;
          padding-left: 1.5em;
          margin-bottom: 1em;
        }

        .ProseMirror li {
          margin-bottom: 0.4em;
          line-height: 1.7;
          color: #334155;
        }

        .ProseMirror blockquote {
          border-left: 4px solid #0ea5e9;
          padding-left: 1em;
          margin: 1.5em 0;
          color: #64748b;
          font-style: italic;
          background: #f0f9ff;
          border-radius: 0 0.5em 0.5em 0;
          padding: 0.75em 1em;
        }

        .ProseMirror hr {
          border: none;
          border-top: 2px solid #e2e8f0;
          margin: 2em 0;
        }

        .ProseMirror img {
          border-radius: 12px;
          max-width: 100%;
          margin: 1.5em auto;
          display: block;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }

        .ProseMirror a {
          color: #0284c7;
          text-decoration: underline;
          text-underline-offset: 2px;
        }

        .ProseMirror a:hover {
          color: #0369a1;
        }

        .ProseMirror code {
          background: #f1f5f9;
          padding: 0.1em 0.4em;
          border-radius: 4px;
          font-size: 0.9em;
          font-family: 'Monaco', 'Consolas', monospace;
          color: #be123c;
        }

        .ProseMirror pre {
          background: #1e293b;
          color: #e2e8f0;
          border-radius: 10px;
          padding: 1em 1.25em;
          overflow-x: auto;
          margin: 1.5em 0;
        }

        .ProseMirror pre code {
          background: none;
          color: inherit;
          font-size: 0.875em;
          padding: 0;
        }
      `}</style>
    </div>
  );
}

function ToolBtn({
  children,
  active,
  onClick,
  title,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      title={title}
      className={`p-1.5 rounded transition-colors ${
        active ? "bg-sky-500 text-white" : "text-slate-300 hover:bg-slate-700 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function SmallBtn({
  children,
  active,
  onClick,
  title,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      title={title}
      className={`flex items-center justify-center p-1.5 rounded-lg transition-colors text-xs ${
        active
          ? "bg-sky-100 text-sky-700 border border-sky-200"
          : "text-slate-600 hover:bg-slate-200 border border-transparent"
      }`}
    >
      {children}
    </button>
  );
}
