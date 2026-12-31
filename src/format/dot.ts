import { canonicalizeSnapshot } from '../model/snapshot.js';
import type { GraphSnapshotV1 } from '../model/types.js';

function quote(value: string): string {
  // DOT does not interpret JSON's control-character escapes (other than \n).
  return JSON.stringify(
    Array.from(value, (character) => {
      const code = character.codePointAt(0)!;
      return (code < 32 && code !== 10) || (code >= 127 && code <= 159)
        ? ' '
        : character;
    }).join(''),
  );
}

export function toDot(snapshot: GraphSnapshotV1): string {
  const canonical = canonicalizeSnapshot(snapshot);
  const lines = [
    'strict digraph RuntimeImpactGraph {',
    '  graph [rankdir="LR"];',
    '  node [shape="box"];',
    '  edge [];',
  ];
  for (const node of canonical.nodes) {
    lines.push(
      `  ${quote(node.id)} [label=${quote(`${node.label}\n${node.kind}`)}];`,
    );
  }
  for (const edge of canonical.edges) {
    lines.push(
      `  ${quote(edge.from)} -> ${quote(edge.to)} [label=${quote(
        `${edge.kind} × ${String(edge.observations)}`,
      )}];`,
    );
  }
  lines.push('}', '');
  return lines.join('\n');
}
