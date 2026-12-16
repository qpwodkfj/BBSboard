"use client";

import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extension-placeholder";
import { TableKit } from "@tiptap/extension-table";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import {
  AlignCenter, AlignLeft, AlignRight, Bold, Code, Columns3, Eraser, Heading1, Heading2, Heading3,
  Highlighter, ImageIcon, Italic, Link2, List, ListOrdered, Loader2, Minus, Palette, Quote, Redo2,
  Rows3, Strikethrough, Table, Trash2, Underline, Undo2, Unlink,
} from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const TEXT_COLORS = ["#222222", "#d62d20", "#ff8315", "#419639", "#009fdb", "#004a8f", "#7c3aed"];
const HIGHLIGHTS = ["#fff3a3", "#d9f2cc", "#cdeefb", "#ffe0c7", "#f3d9ff"];

type Props = {
  name: string;               // 폼에 함께 제출될 hidden input 이름
  defaultValue?: string;
  invalid?: boolean;
};

export function RichTextEditor({ name, defaultValue = "", invalid }: Props) {
  const [html, setHtml] = useState(defaultValue);

  const editor = useEditor({
    immediatelyRender: false, // Next.js SSR 에서 hydration 오류 방지
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Image.configure({ inline: false }),
      TableKit.configure({ table: { resizable: true } }),
      Placeholder.configure({ placeholder: "내용을 입력하세요. 툴바로 글자 모양, 이미지, 표를 넣을 수 있습니다." }),
    ],
    content: defaultValue,
    editorProps: { attributes: { class: "prose-board px-5 py-4" } },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? "" : editor.getHTML()),
  });

  return (
    <div className={cn("border bg-white", invalid ? "border-destructive" : "border-input", "focus-within:border-primary")}>
      {editor ? <Toolbar editor={editor} /> : <div className="h-[46px] border-b bg-muted" />}
      <EditorContent editor={editor} />
      <input type="hidden" name={name} value={html} />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  // 툴바 버튼의 활성 상태를 에디터 상태에 맞춰 다시 그립니다.
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      h1: e.isActive("heading", { level: 1 }),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      code: e.isActive("codeBlock"),
      link: e.isActive("link"),
      left: e.isActive({ textAlign: "left" }),
      center: e.isActive({ textAlign: "center" }),
      right: e.isActive({ textAlign: "right" }),
      table: e.isActive("table"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();

  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("링크 주소를 입력하세요", prev ?? "https://");
    if (url === null) return;
    if (url.trim() === "") return chain().extendMarkRange("link").unsetLink().run();
    chain().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "업로드 실패");
      chain().setImage({ src: data.url, alt: file.name }).run();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "이미지 업로드에 실패했습니다.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b bg-muted px-2 py-1.5">
      <Btn title="실행 취소" onClick={() => chain().undo().run()} disabled={!s.canUndo}><Undo2 /></Btn>
      <Btn title="다시 실행" onClick={() => chain().redo().run()} disabled={!s.canRedo}><Redo2 /></Btn>
      <Sep />
      <Btn title="제목 1" active={s.h1} onClick={() => chain().toggleHeading({ level: 1 }).run()}><Heading1 /></Btn>
      <Btn title="제목 2" active={s.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}><Heading2 /></Btn>
      <Btn title="제목 3" active={s.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}><Heading3 /></Btn>
      <Sep />
      <Btn title="굵게 (Ctrl+B)" active={s.bold} onClick={() => chain().toggleBold().run()}><Bold /></Btn>
      <Btn title="기울임 (Ctrl+I)" active={s.italic} onClick={() => chain().toggleItalic().run()}><Italic /></Btn>
      <Btn title="밑줄 (Ctrl+U)" active={s.underline} onClick={() => chain().toggleUnderline().run()}><Underline /></Btn>
      <Btn title="취소선" active={s.strike} onClick={() => chain().toggleStrike().run()}><Strikethrough /></Btn>
      <Swatches
        icon={<Palette />}
        title="글자색"
        colors={TEXT_COLORS}
        onPick={(c) => chain().setColor(c).run()}
        onClear={() => chain().unsetColor().run()}
      />
      <Swatches
        icon={<Highlighter />}
        title="형광펜"
        colors={HIGHLIGHTS}
        onPick={(c) => chain().setHighlight({ color: c }).run()}
        onClear={() => chain().unsetHighlight().run()}
      />
      <Btn title="서식 지우기" onClick={() => chain().unsetAllMarks().clearNodes().run()}><Eraser /></Btn>
      <Sep />
      <Btn title="왼쪽 정렬" active={s.left} onClick={() => chain().setTextAlign("left").run()}><AlignLeft /></Btn>
      <Btn title="가운데 정렬" active={s.center} onClick={() => chain().setTextAlign("center").run()}><AlignCenter /></Btn>
      <Btn title="오른쪽 정렬" active={s.right} onClick={() => chain().setTextAlign("right").run()}><AlignRight /></Btn>
      <Sep />
      <Btn title="글머리 기호" active={s.bullet} onClick={() => chain().toggleBulletList().run()}><List /></Btn>
      <Btn title="번호 목록" active={s.ordered} onClick={() => chain().toggleOrderedList().run()}><ListOrdered /></Btn>
      <Btn title="인용" active={s.quote} onClick={() => chain().toggleBlockquote().run()}><Quote /></Btn>
      <Btn title="코드 블록" active={s.code} onClick={() => chain().toggleCodeBlock().run()}><Code /></Btn>
      <Btn title="구분선" onClick={() => chain().setHorizontalRule().run()}><Minus /></Btn>
      <Sep />
      <Btn title="링크" active={s.link} onClick={setLink}><Link2 /></Btn>
      {s.link && <Btn title="링크 해제" onClick={() => chain().unsetLink().run()}><Unlink /></Btn>}
      <Btn title="이미지 업로드" onClick={() => fileRef.current?.click()} disabled={uploading}>
        {uploading ? <Loader2 className="animate-spin" /> : <ImageIcon />}
      </Btn>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])}
      />
      <Btn title="표 삽입 (3×3)" onClick={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
        <Table />
      </Btn>
      {s.table && (
        <>
          <Btn title="행 추가" onClick={() => chain().addRowAfter().run()}><Rows3 /></Btn>
          <Btn title="열 추가" onClick={() => chain().addColumnAfter().run()}><Columns3 /></Btn>
          <Btn title="행 삭제" onClick={() => chain().deleteRow().run()}><span className="text-xs font-semibold">-행</span></Btn>
          <Btn title="열 삭제" onClick={() => chain().deleteColumn().run()}><span className="text-xs font-semibold">-열</span></Btn>
          <Btn title="표 삭제" onClick={() => chain().deleteTable().run()}><Trash2 /></Btn>
        </>
      )}
    </div>
  );
}

function Btn({
  children, title, onClick, active, disabled,
}: { children: ReactNode; title: string; onClick: () => void; active?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()} // 클릭해도 에디터 선택 영역 유지
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-8 min-w-8 items-center justify-center px-1.5 text-ink transition-colors duration-200 hover:bg-white disabled:opacity-30 [&_svg]:size-4",
        active && "bg-white text-primary-text shadow-[inset_0_-2px_0_var(--green-500)]",
      )}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <span className="mx-1 h-5 w-px bg-border" aria-hidden />;
}

function Swatches({
  icon, title, colors, onPick, onClear,
}: { icon: ReactNode; title: string; colors: string[]; onPick: (c: string) => void; onClear: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <Btn title={title} onClick={() => setOpen((o) => !o)} active={open}>{icon}</Btn>
      {open && (
        <div className="absolute left-0 top-9 z-20 flex gap-1 border bg-white p-2">
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              title={c}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => { onPick(c); setOpen(false); }}
              className="size-6 border border-black/10"
              style={{ backgroundColor: c }}
            />
          ))}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { onClear(); setOpen(false); }}
            className="h-6 border px-1.5 text-xs"
          >
            없음
          </button>
        </div>
      )}
    </div>
  );
}
