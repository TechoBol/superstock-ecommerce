import { Fragment } from "react";
import { Link } from "react-router-dom";

/**
 * Texto con formato mínimo para contenidos (src/content):
 * [texto](/ruta) → enlace · **texto** → negrita.
 */
export function RichText({ text }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, label, href] = link;
      return href.startsWith("/") ? <Link key={i} to={href}>{label}</Link> : <a key={i} href={href} target="_blank" rel="noreferrer">{label}</a>;
    }
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Bloques de una sección: párrafos, listas y tablas. */
export function Blocks({ blocks }) {
  return blocks.map((b, i) => {
    if (b.p) return <p key={i}><RichText text={b.p} /></p>;
    if (b.ul) return <ul key={i}>{b.ul.map((t) => <li key={t}><RichText text={t} /></li>)}</ul>;
    if (b.ol) return <ol key={i}>{b.ol.map((t) => <li key={t}><RichText text={t} /></li>)}</ol>;
    if (b.table) {
      return (
        <div key={i} className="table">
          <table>
            <thead><tr>{b.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{b.table.rows.map((r) => <tr key={r[0]}>{r.map((c, j) => <td key={j} data-label={b.table.head[j]}><RichText text={c} /></td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    }
    return null;
  });
}
