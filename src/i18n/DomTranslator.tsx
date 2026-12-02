import { useEffect } from 'react';
import { useLang } from './context';
import { zhDict, zhRules } from './zhDict';

/*
 * Chinese for pages whose text is written straight into the markup (Electronbot, PullBack,
 * Mirror, NoteBlock, Housing, the systematic sections). When the language is Chinese, every
 * text node and alt / aria-label in the page whose English text is in zhDict is swapped for
 * its Chinese, and swapped back when the language returns to English. Text that React later
 * changes is translated again. Code, the phone apps and anything under [data-no-translate]
 * are left alone. Pages that already use translations.ts or useTx have no English left to
 * match, so they are not affected.
 */

const SKIP = 'pre,code,script,style,textarea,input,iframe,[data-no-translate]';
const ATTRS = ['alt', 'aria-label', 'placeholder', 'title'] as const;

function lookup(text: string): string | undefined {
  const key = text.replace(/\s+/g, ' ').trim();
  if (!key || !/[A-Za-z]/.test(key)) return undefined;
  const hit = zhDict[key];
  if (hit !== undefined) return hit;
  for (const [re, to] of zhRules) {
    if (re.test(key)) return key.replace(re, to);
  }
  return undefined;
}

export default function DomTranslator() {
  const { lang } = useLang();

  useEffect(() => {
    if (lang !== 'zh') return;
    const root = document.body;
    // What was there before, and what we wrote, so switching back only undoes our own writes.
    const textOriginal = new Map<Text, { en: string; zh: string }>();
    const attrOriginal = new Map<Element, Map<string, { en: string; zh: string }>>();
    let writing = false;

    const skip = (el: Element | null) => !el || !!el.closest(SKIP);

    const doText = (node: Text) => {
      if (skip(node.parentElement)) return;
      const value = node.nodeValue ?? '';
      const zh = lookup(value);
      if (zh === undefined) return;
      const lead = value.match(/^\s*/)?.[0] ?? '';
      const trail = value.match(/\s*$/)?.[0] ?? '';
      const written = lead + zh + trail;
      textOriginal.set(node, { en: value, zh: written });
      writing = true;
      node.nodeValue = written;
      writing = false;
    };

    const doAttrs = (el: Element) => {
      if (skip(el)) return;
      for (const a of ATTRS) {
        const value = el.getAttribute(a);
        if (!value) continue;
        const zh = lookup(value);
        if (zh === undefined) continue;
        let saved = attrOriginal.get(el);
        if (!saved) attrOriginal.set(el, (saved = new Map()));
        saved.set(a, { en: value, zh });
        writing = true;
        el.setAttribute(a, zh);
        writing = false;
      }
    };

    const walk = (start: Node) => {
      if (start.nodeType === Node.TEXT_NODE) {
        doText(start as Text);
        return;
      }
      if (start.nodeType !== Node.ELEMENT_NODE) return;
      const el = start as Element;
      if (skip(el)) return;
      doAttrs(el);
      el.querySelectorAll('[alt],[aria-label],[placeholder],[title]').forEach(doAttrs);
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n: Node | null;
      while ((n = tw.nextNode())) doText(n as Text);
    };

    walk(root);

    const observer = new MutationObserver((records) => {
      if (writing) return;
      for (const r of records) {
        if (r.type === 'characterData') doText(r.target as Text);
        else if (r.type === 'attributes') doAttrs(r.target as Element);
        else r.addedNodes.forEach(walk);
      }
    });
    observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });

    return () => {
      observer.disconnect();
      textOriginal.forEach((v, node) => {
        if (node.nodeValue === v.zh) node.nodeValue = v.en;
      });
      attrOriginal.forEach((saved, el) => {
        saved.forEach((v, a) => {
          if (el.getAttribute(a) === v.zh) el.setAttribute(a, v.en);
        });
      });
    };
  }, [lang]);

  return null;
}
