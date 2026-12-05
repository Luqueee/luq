import { isAlias, isMap, isNode, isScalar, isSeq, parseDocument, YAMLMap, YAMLSeq } from 'yaml';
import type { CollectionTag, Document, Node, ScalarTag } from 'yaml';
import { ComposeError } from '../topology';

const marker = Symbol('compose-tag');
interface Tagged {
  readonly [marker]: '!reset' | '!override';
  readonly value: unknown;
}
function tagged(value: unknown): value is Tagged {
  return (
    typeof value === 'object' &&
    value !== null &&
    marker in value &&
    (value[marker] === '!reset' || value[marker] === '!override') &&
    'value' in value
  );
}
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && !tagged(value);
}

function array(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function convertMap(node: YAMLMap, doc: Document, seen: Set<Node>): unknown {
  const map: Record<string, unknown> = Object.fromEntries([]);
  for (const pair of node.items) {
    if (!isScalar(pair.key) || typeof pair.key.value !== 'string')
      throw new Error('YAML map keys must be strings');
    Object.defineProperty(map, pair.key.value, {
      value: convert(pair.value, doc, seen),
      enumerable: true,
      configurable: true,
      writable: true,
    });
  }
  return map;
}

function convert(node: unknown, doc: Document, seen: Set<Node>): unknown {
  if (node === null) return null;
  if (!isNode(node)) throw new Error('invalid YAML node');
  if (seen.has(node)) throw new Error('recursive YAML alias');
  if (isAlias(node)) {
    const resolved = node.resolve(doc);
    if (!resolved) throw new Error(`unresolved YAML alias ${node.source}`);
    return convert(resolved, doc, new Set([...seen, node]));
  }
  const children = new Set([...seen, node]);
  let value: unknown;
  if (isMap(node)) value = convertMap(node, doc, children);
  else if (isSeq(node)) value = node.items.map((item) => convert(item, doc, children));
  else value = node.value;
  return node.tag === '!reset' || node.tag === '!override' ? { [marker]: node.tag, value } : value;
}

/** Parse a source while retaining Compose merge tags. */
export function parseSource(text: string, name: string): unknown {
  const customTags: (CollectionTag | ScalarTag)[] = ['!reset', '!override'].flatMap(
    (tag): (CollectionTag | ScalarTag)[] => [
      { tag, collection: 'map', nodeClass: YAMLMap },
      { tag, collection: 'seq', nodeClass: YAMLSeq },
      { tag, resolve: (value: string) => value },
    ],
  );
  const doc = parseDocument(text, { customTags, uniqueKeys: true });
  if (doc.errors.length)
    throw new ComposeError(doc.errors.map((error) => ({ key: name, message: error.message })));
  try {
    return convert(doc.contents, doc, new Set());
  } catch (error) {
    throw new ComposeError([
      { key: name, message: error instanceof Error ? error.message : String(error) },
    ]);
  }
}

/** Merge two parsed Compose values. */
export function merge(base: unknown, next: unknown): unknown {
  if (tagged(next)) return next[marker] === '!reset' ? undefined : next.value;
  if (array(base) && array(next)) return [...base, ...next];
  if (record(next)) {
    const result: Record<string, unknown> = Object.fromEntries(
      record(base) ? Object.entries(base) : [],
    );
    for (const [key, value] of Object.entries(next)) {
      const merged = merge(result[key], value);
      if (merged === undefined) delete result[key];
      else
        Object.defineProperty(result, key, {
          value: merged,
          enumerable: true,
          configurable: true,
          writable: true,
        });
    }
    return result;
  }
  return next;
}
