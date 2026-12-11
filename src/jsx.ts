// A tiny JSX runtime that renders straight to SVG markup strings, so the deck's
// scene code runs on a static page without React.
export type ReactNode = unknown;

export class Raw {
  constructor(readonly s: string) {}
  toString() {
    return this.s;
  }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const KEEP = new Set(['viewBox', 'preserveAspectRatio', 'gradientUnits', 'gradientTransform', 'patternUnits', 'clipPathUnits']);
const attr = (k: string) => (KEEP.has(k) ? k : k === 'className' ? 'class' : k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`));

const css = (o: Record<string, unknown>) =>
  Object.entries(o)
    .filter(([, v]) => v != null && v !== false)
    .map(([k, v]) => `${attr(k)}:${v}`)
    .join(';');

const kids = (c: unknown): string => {
  if (c == null || c === false || c === true) return '';
  if (Array.isArray(c)) return c.map(kids).join('');
  if (c instanceof Raw) return c.s;
  return esc(String(c));
};

type Comp = (p: Record<string, unknown>) => unknown;

export function h(tag: string | Comp, props: Record<string, unknown> | null, ...children: unknown[]): Raw {
  if (typeof tag === 'function') return new Raw(kids(tag({ ...(props ?? {}), children: children.length === 1 ? children[0] : children })));
  let a = '';
  for (const [k, v] of Object.entries(props ?? {})) {
    if (k === 'key' || k === 'children' || v == null || v === false) continue;
    const val = k === 'style' && typeof v === 'object' ? css(v as Record<string, unknown>) : String(v);
    a += ` ${attr(k)}="${esc(val)}"`;
  }
  return new Raw(`<${tag}${a}>${kids(children)}</${tag}>`);
}

export const Frag = (p: { children?: unknown }) => new Raw(kids(p.children));

export const render = (n: unknown) => kids(n);
