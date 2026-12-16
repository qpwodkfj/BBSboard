import "server-only";
import sanitizeHtml from "sanitize-html";

const colorValue = [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i, /^var\(--[\w-]+\)$/];

/**
 * 에디터에서 온 HTML 을 허용 목록 방식으로 정제해 XSS 를 막습니다.
 * 저장할 때와 화면에 표시할 때 두 번 적용합니다.
 */
export function sanitizePostHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "h1", "h2", "h3", "strong", "b", "em", "i", "u", "s", "del",
      "blockquote", "pre", "code", "ul", "ol", "li", "hr", "a", "span", "mark", "img",
      "table", "colgroup", "col", "thead", "tbody", "tr", "th", "td",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      mark: ["data-color", "style"],
      span: ["style"],
      p: ["style"],
      h1: ["style"],
      h2: ["style"],
      h3: ["style"],
      th: ["colspan", "rowspan", "colwidth", "style"],
      td: ["colspan", "rowspan", "colwidth", "style"],
      col: ["style"],
      pre: ["class"],
      code: ["class"],
    },
    allowedStyles: {
      "*": {
        color: colorValue,
        "background-color": colorValue,
        "text-align": [/^(left|right|center|justify)$/],
        width: [/^\d+(px|%)$/],
        "min-width": [/^\d+(px|%)$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: [] }, // 외부 이미지 차단: 업로드한 /uploads/... 만 허용
    allowProtocolRelative: false,
    exclusiveFilter: (frame) =>
      frame.tag === "img" && !/^\/uploads\/[\w-]+\.(png|jpg|gif|webp)$/.test(frame.attribs.src ?? ""),
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer nofollow" }),
    },
  });
}

/** 태그를 뺀 실제 글자나 이미지가 있는지 확인 */
export function hasMeaningfulContent(html: string) {
  if (/<img\s/i.test(html)) return true;
  const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} });
  return text.replace(/&nbsp;/g, " ").trim().length > 0;
}
