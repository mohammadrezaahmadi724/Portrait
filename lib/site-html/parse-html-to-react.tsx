import { createElement, Fragment, type ReactNode } from "react";

const VOID = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

type Node =
  | { text: string }
  | { tag: string; props: Record<string, string>; children: Node[] };

function parseAttrs(s: string): Record<string, string> {
  const props: Record<string, string> = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s)) !== null) {
    const name = m[1];
    const val = m[3] !== undefined ? m[3] : m[4];
    if (name === "class") props.className = val;
    else if (name === "for") props.htmlFor = val;
    else props[name] = val;
  }
  return props;
}

export function parseHtmlToReact(html: string): ReactNode[] {
  const roots: Node[] = [];
  const stack: { tag: string | null; children: Node[] }[] = [{ tag: null, children: roots }];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z0-9:-]+)(\s[^>]*)?\/?>|([^<]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    if (m[1] === "/") {
      const name = m[2].toLowerCase();
      while (stack.length > 1) {
        const top = stack.pop()!;
        if (top.tag === name) break;
      }
      continue;
    }
    if (m[2]) {
      const name = m[2].toLowerCase();
      const selfClose = /\/>$/.test(m[0]) || VOID.has(name);
      const props = parseAttrs(m[3] || "");
      const node: Node = { tag: name, props, children: [] };
      stack[stack.length - 1].children.push(node);
      if (!selfClose) stack.push({ tag: name, children: node.children });
      continue;
    }
    const text = m[4];
    if (text?.length) stack[stack.length - 1].children.push({ text });
  }

  function toEl(n: Node, key: number): ReactNode {
    if ("text" in n) return n.text;
    const ch = n.children.map((c, i) => toEl(c, i));
    return createElement(
      n.tag,
      { ...n.props, key },
      ch.length === 0 ? undefined : ch.length === 1 ? ch[0] : ch
    );
  }
  return roots.map((n, i) => toEl(n, i));
}

export function LegacyHtmlBlock({ html }: { html: string }) {
  const nodes = parseHtmlToReact(html);
  return <Fragment>{nodes}</Fragment>;
}