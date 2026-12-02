import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkHtml from "remark-html";

const BLOGS_DIR = path.join(process.cwd(), "content", "blogs");

export interface BlogMeta {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  tocLevel?: number;
}

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export interface Blog extends BlogMeta {
  contentHtml: string;
  toc: TocItem[];
}


function readMeta(slug: string): BlogMeta {
  const fullPath = path.join(BLOGS_DIR, `${slug}.md`);
  const { data } = matter(fs.readFileSync(fullPath, "utf8"));
  return {
    slug,
    title: data.title as string,
    date: String(data.date),
    description: data.description as string,
    tags: (data.tags as string[]) ?? [],
    tocLevel: typeof data.tocLevel === "number" ? data.tocLevel : undefined,
  };
}

function slugs(): string[] {
  return fs
    .readdirSync(BLOGS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
}

export function getAllBlogs(): BlogMeta[] {
  return slugs()
    .map(readMeta)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

function transformTooltips(content: string): {
  content: string;
  tooltips: Array<{ token: string; term: string; tooltip: string }>;
} {
  const tooltips: Array<{ token: string; term: string; tooltip: string }> = [];
  const transformed = content.replace(/\{([^|{}]+)\|([^{}]+)\}/g, (_match, term: string, tooltip: string) => {
    const token = `TOOLTIPTOKEN${tooltips.length}X`;
    tooltips.push({
      token,
      term: term.trim(),
      tooltip: tooltip.trim(),
    });
    return token;
  });

  return { content: transformed, tooltips };
}

function injectTooltips(content: string, tooltips: Array<{ token: string; term: string; tooltip: string }>): string {
  return tooltips.reduce((result, { token, term, tooltip }) => {
    const escapedTooltip = tooltip.replace(/"/g, "&quot;");
    return result.replace(
      token,
      `<span class="tooltip-term" data-tooltip="${escapedTooltip}">${term}</span>`
    );
  }, content);
}

// Custom tree syntax:
// :::tree
// .git
//   config
//   HEAD
//   objects/
//     info/
//     pack/
// :::
// Indentation (2 spaces) = depth. Trailing / = folder. !!name!! = highlighted.
// Collapsible folders: /+ = open by default, /- = closed by default
let treeCounter = 0;
function transformTree(content: string): string {
  const regex = /:::tree\n([\s\S]*?)\n:::/g;

  return content.replace(regex, (_match, body: string) => {
    const lines: string[] = body.split("\n");
    const nodes: { depth: number; name: string; isDir: boolean; highlight: boolean; collapse: null | boolean }[] = [];

    for (const line of lines) {
      if (line.trim() === "") continue;
      const stripped = line.replace(/\t/g, "  ");
      const indent = stripped.search(/\S/);
      const depth = Math.floor(indent / 2);
      let name = stripped.trim();

      const highlight = name.includes("!!");
      name = name.replace(/!!/g, "");

      // Check for collapsible: /+ (open) or /- (closed)
      let collapse: null | boolean = null;
      if (name.endsWith("/+")) {
        collapse = true; // open
        name = name.slice(0, -2);
      } else if (name.endsWith("/-")) {
        collapse = false; // closed
        name = name.slice(0, -2);
      }

      const isDir = name.endsWith("/") || collapse !== null;
      if (name.endsWith("/")) name = name.slice(0, -1);

      nodes.push({ depth, name, isDir, highlight, collapse });
    }

    const htmlLines: string[] = [];

    for (let i = 0; i < nodes.length; i++) {
      const { depth, name, isDir, highlight, collapse } = nodes[i];

      const hlClass = highlight ? " tree-hl" : "";
      const icon = isDir ? '<span class="tree-icon tree-folder"></span>' : '<span class="tree-icon tree-file"></span>';

      if (collapse !== null) {
        // Find all children (nodes with depth > this node's depth until we hit same or lower)
        const childStart = i + 1;
        let childEnd = childStart;
        for (let j = childStart; j < nodes.length; j++) {
          if (nodes[j].depth <= depth) break;
          childEnd = j + 1;
        }

        const id = `tree-col-${treeCounter++}`;
        const checked = collapse ? ' checked' : '';

        htmlLines.push(`<div class="tree-col-block">`);
        htmlLines.push(`<input type="checkbox" id="${id}" class="tree-col-check"${checked} />`);
        htmlLines.push(`<div class="tree-row tree-col-row" style="--depth:${depth}"><label for="${id}" class="tree-name tree-col-label${hlClass}">${icon}${name}</label></div>`);
        htmlLines.push(`<div class="tree-col-content"><div class="tree-col-inner">`);

        // Render children
        for (let j = childStart; j < childEnd; j++) {
          const c = nodes[j];
          const cHl = c.highlight ? " tree-hl" : "";
          const cIcon = c.isDir ? '<span class="tree-icon tree-folder"></span>' : '<span class="tree-icon tree-file"></span>';
          const cNameHtml = `<span class="tree-name${cHl}">${cIcon}${c.name}</span>`;
          htmlLines.push(`<div class="tree-row" style="--depth:${c.depth}">${cNameHtml}</div>`);
        }

        htmlLines.push(`</div></div></div>`);
        i = childEnd - 1; // skip children
      } else {
        const nameHtml = `<span class="tree-name${hlClass}">${icon}${name}</span>`;
        htmlLines.push(`<div class="tree-row" style="--depth:${depth}">${nameHtml}</div>`);
      }
    }

    return `<div class="tree-view">${htmlLines.join("\n")}</div>`;
  });
}

// Custom graph syntax for box-and-arrow diagrams (commits, trees, blobs, branches):
// :::graph
// canvas 620 260                         optional, sets the viewBox (default 620x260)
// <type> <id> <cx> <cy> <w> <label>[|<sub>]   a node, centered at cx,cy, width w
// <from> -> <to> [| <label>]             a normal (warm) arrow between two nodes
// <from> => <to> [| <label>]             an accent (green) arrow, for "reuse" style links
// :::
// types: commit, commitnew, tree, blob, blobnew, branch, head, label (text only)
//        box, accent, muted (generic aliases of tree, commit, blob)
// Arrows auto-connect from box border to box border, so any direction works.
interface GNode {
  type: string;
  cx: number;
  cy: number;
  w: number;
  h: number;
  label: string;
  sub: string;
}
let graphCounter = 0;
function transformGraph(content: string): string {
  const regex = /:::graph\n([\s\S]*?)\n:::/g;

  const COL: Record<string, { fill: string; stroke: string; text: string; sub: string; dash?: string }> = {
    commit: { fill: "#0e0e0e", stroke: "#34d399", text: "#34d399", sub: "#6b7f77" },
    commitnew: { fill: "#0f2a20", stroke: "#34d399", text: "#6ee7b7", sub: "#6b9c88" },
    tree: { fill: "#0e0e0e", stroke: "#737373", text: "#d4d4d4", sub: "#8a8a8a" },
    blob: { fill: "#0e0e0e", stroke: "#404040", text: "#8a8a8a", sub: "#6b6b6b", dash: "3 3" },
    blobnew: { fill: "#161616", stroke: "#a3a3a3", text: "#d4d4d4", sub: "#8a8a8a", dash: "3 3" },
    branch: { fill: "#0e0e0e", stroke: "#525252", text: "#a3a3a3", sub: "#6b6b6b" },
    head: { fill: "#e5e5e5", stroke: "#e5e5e5", text: "#0e0e0e", sub: "#404040" },
  };
  // generic aliases for non-git diagrams
  COL.box = COL.tree;
  COL.accent = COL.commit;
  COL.muted = COL.blob;

  // point where the line from a node's center toward (tx,ty) exits its box border
  const edgePt = (n: GNode, tx: number, ty: number): [number, number] => {
    const dx = tx - n.cx;
    const dy = ty - n.cy;
    if (dx === 0 && dy === 0) return [n.cx, n.cy];
    const sx = dx === 0 ? Infinity : n.w / 2 / Math.abs(dx);
    const sy = dy === 0 ? Infinity : n.h / 2 / Math.abs(dy);
    const s = Math.min(sx, sy);
    return [n.cx + dx * s, n.cy + dy * s];
  };

  return content.replace(regex, (_match, body: string) => {
    const gid = graphCounter++;
    let W = 620;
    let H = 260;
    const nodes: Record<string, GNode> = {};
    const order: string[] = [];
    const edges: { from: string; to: string; accent: boolean; label: string }[] = [];

    for (const raw of body.split("\n")) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      if (line.startsWith("canvas")) {
        const p = line.split(/\s+/);
        W = Number(p[1]) || W;
        H = Number(p[2]) || H;
        continue;
      }
      const em = line.match(/^(\S+)\s*(=>|->)\s*(\S+)(?:\s*\|\s*(.*))?$/);
      if (em) {
        edges.push({ from: em[1], to: em[3], accent: em[2] === "=>", label: (em[4] || "").trim() });
        continue;
      }
      const t = line.split(/\s+/);
      if (t.length < 5) continue;
      const [type, id, cx, cy, w] = t;
      const [label, sub = ""] = t.slice(5).join(" ").split("|").map((s) => s.trim());
      const h = type === "branch" || type === "head" || type === "label" ? 36 : 44;
      nodes[id] = { type, cx: Number(cx), cy: Number(cy), w: Number(w), h, label, sub };
      order.push(id);
    }

    const out: string[] = [];
    out.push(
      `<div class="git-graph" style="max-width:${W}px;margin:1.5rem auto;user-select:none;-webkit-user-select:none;pointer-events:none;" role="img">`
    );
    out.push(
      `<svg width="100%" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="display:block;font-family:'JetBrains Mono',monospace;">`
    );

    // nodes
    for (const id of order) {
      const n = nodes[id];
      if (n.type === "label") {
        out.push(`<text x="${n.cx}" y="${n.cy + 5}" font-size="14" text-anchor="middle" fill="#737373">${n.label}</text>`);
        continue;
      }
      const c = COL[n.type] || COL.commit;
      const x = n.cx - n.w / 2;
      const y = n.cy - n.h / 2;
      out.push(`<rect x="${x}" y="${y}" width="${n.w}" height="${n.h}" rx="3" fill="${c.fill}" stroke="${c.stroke}"${c.dash ? ` stroke-dasharray="${c.dash}"` : ""}/>`);
      if (n.sub) {
        out.push(`<text x="${n.cx}" y="${n.cy - 2}" font-size="12" text-anchor="middle" fill="${c.text}">${n.label}</text>`);
        out.push(`<text x="${n.cx}" y="${n.cy + 15}" font-size="11" text-anchor="middle" fill="${c.sub}">${n.sub}</text>`);
      } else {
        out.push(`<text x="${n.cx}" y="${n.cy + 4}" font-size="12" text-anchor="middle" fill="${c.text}">${n.label}</text>`);
      }
    }

    // edges (drawn on top so arrowheads sit over box borders).
    // Arrowheads are explicit oriented polygons, no <marker> (markers render
    // inconsistently once the blog's CSS is applied).
    for (const e of edges) {
      const a = nodes[e.from];
      const b = nodes[e.to];
      if (!a || !b) continue;
      const [x1, y1] = edgePt(a, b.cx, b.cy);
      const [x2, y2] = edgePt(b, a.cx, a.cy);
      const color = e.accent ? "#34d399" : "#525252";
      // unit vector along the edge, and its perpendicular
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const px = -uy;
      const py = ux;
      const AH = 9; // arrowhead length
      const AW = 4.6; // arrowhead half-width
      const bx = x2 - ux * AH; // base of the arrowhead
      const by = y2 - uy * AH;
      const p = (vx: number, vy: number) => `${vx.toFixed(1)},${vy.toFixed(1)}`;
      out.push(
        `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${color}" stroke-width="1"/>`
      );
      out.push(
        `<polygon points="${p(x2, y2)} ${p(bx + px * AW, by + py * AW)} ${p(bx - px * AW, by - py * AW)}" fill="${color}"/>`
      );
      if (e.label) {
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const cw = e.label.length * 7 + 10;
        out.push(`<rect x="${(mx - cw / 2).toFixed(1)}" y="${(my - 9).toFixed(1)}" width="${cw}" height="18" fill="#0e0e0e"/>`);
        out.push(`<text x="${mx.toFixed(1)}" y="${(my + 4).toFixed(1)}" font-size="11" text-anchor="middle" fill="#34d399">${e.label}</text>`);
      }
    }

    out.push(`</svg></div>`);
    return out.join("\n");
  });
}

// Blog images are raw <img> tags, so next/image can't be used on them. Route local
// png/jpg images through Next's image optimizer instead (resized, served as webp,
// cached) and lazy load them.
const IMG_WIDTHS = [640, 828, 1080, 1920];
function optimizeImages(html: string): string {
  return html.replace(
    /<img\b([^>]*?)\bsrc="(\/[^"]+\.(?:png|jpe?g))"([^>]*?)(\/?)>/gi,
    (_m, pre: string, src: string, post: string, close: string) => {
      const enc = encodeURIComponent(src);
      const url = (w: number) => `/_next/image?url=${enc}&w=${w}&q=75`;
      const srcset = IMG_WIDTHS.map((w) => `${url(w)} ${w}w`).join(", ");
      const lazy = /\bloading=/.test(pre + post) ? "" : ' loading="lazy" decoding="async"';
      return `<img${pre}src="${url(1080)}" srcset="${srcset}" sizes="(max-width: 800px) 100vw, 800px"${lazy}${post}${close}>`;
    }
  );
}

// Give each h2/h3 an id (slug of its text) and pull out a flat TOC list.
function extractToc(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const used = new Set<string>();

  const slugify = (s: string) =>
    s
      .toLowerCase()
      .replace(/<[^>]+>/g, "")
      .replace(/&[a-z]+;/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-") || "section";

  const out = html.replace(/<h([123])>([\s\S]*?)<\/h\1>/g, (_m, lvl: string, inner: string) => {
    let id = slugify(inner);
    let n = 2;
    while (used.has(id)) id = `${slugify(inner)}-${n++}`;
    used.add(id);

    const text = inner.replace(/<[^>]+>/g, "").trim();
    toc.push({ id, text, level: Number(lvl) });
    return `<h${lvl} id="${id}">${inner}</h${lvl}>`;
  });

  return { html: out, toc };
}

async function transformFaq(content: string): Promise<string> {
  const regex = /:::faq (.+)\n([\s\S]*?)\n:::/g;
  const matches = [...content.matchAll(regex)];
  let result = content;
  let index = 0;

  for (const match of matches) {
    const [full, question, answerRaw] = match;
    const answerHtml = (
      await remark().use(remarkHtml, { sanitize: false }).process(answerRaw)
    ).toString();
    const id = `faq-${index++}`;
    const html = `<div class="faq">
<input type="checkbox" id="${id}" class="faq-checkbox" />
<label for="${id}" class="faq-question">${question.trim()}</label>
<div class="faq-content">
<div class="faq-content-inner">

${answerHtml}

</div>
</div>
</div>`;
    result = result.replace(full, html);
  }

  return result;
}

export async function getBlogBySlug(slug: string): Promise<Blog | undefined> {
  const fullPath = path.join(BLOGS_DIR, `${slug}.md`);
  if (!fs.existsSync(fullPath)) return undefined;

  const { data, content: rawContent } = matter(fs.readFileSync(fullPath, "utf8"));
  const { content: withTooltips, tooltips } = transformTooltips(rawContent);
  const withTree = transformTree(withTooltips);
  const withGraph = transformGraph(withTree);
  const withFaq = await transformFaq(withGraph);

  const processed = await remark().use(remarkHtml, { sanitize: false }).process(withFaq);
  const { html, toc } = extractToc(optimizeImages(injectTooltips(processed.toString(), tooltips)));

  return {
    slug,
    title: data.title as string,
    date: String(data.date),
    description: data.description as string,
    tags: (data.tags as string[]) ?? [],
    tocLevel: typeof data.tocLevel === "number" ? data.tocLevel : undefined,
    contentHtml: html,
    toc,
  };
}

export function getAllSlugs(): { slug: string }[] {
  return slugs().map((slug) => ({ slug }));
}
