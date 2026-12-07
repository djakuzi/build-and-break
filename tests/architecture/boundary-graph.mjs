// F04.4: deterministic file and owner SCCs; no source execution.
import { classify } from './boundary-policy.mjs';

function adjacency(vertices, edges) {
  const map = new Map([...vertices].sort().map((v) => [v, []]));
  for (const e of edges) if (map.has(e.from) && map.has(e.to)) map.get(e.from).push(e);
  for (const list of map.values())
    list.sort((a, b) => a.to.localeCompare(b.to) || a.kind.localeCompare(b.kind));
  return map;
}
// Iterative Kosaraju avoids JS call-stack dependence on long import chains.
export function stronglyConnected(vertices, edges) {
  const forward = adjacency(vertices, edges);
  const reverse = adjacency(
    vertices,
    edges.map((e) => ({ ...e, from: e.to, to: e.from })),
  );
  const seen = new Set(),
    order = [];
  for (const start of forward.keys()) {
    if (seen.has(start)) continue;
    seen.add(start);
    const stack = [[start, 0]];
    while (stack.length) {
      const frame = stack.at(-1),
        list = forward.get(frame[0]);
      if (frame[1] >= list.length) {
        order.push(frame[0]);
        stack.pop();
        continue;
      }
      const next = list[frame[1]++].to;
      if (!seen.has(next)) {
        seen.add(next);
        stack.push([next, 0]);
      }
    }
  }
  seen.clear();
  const result = [];
  for (const start of order.reverse()) {
    if (seen.has(start)) continue;
    const stack = [start],
      group = [];
    seen.add(start);
    while (stack.length) {
      const v = stack.pop();
      group.push(v);
      for (const e of reverse.get(v))
        if (!seen.has(e.to)) {
          seen.add(e.to);
          stack.push(e.to);
        }
    }
    result.push(group.sort());
  }
  return result.sort((a, b) => a[0].localeCompare(b[0]));
}
function pathTo(map, start, match, allowed = null) {
  const q = [start],
    previous = new Map([[start, null]]);
  for (let i = 0; i < q.length; i++) {
    const current = q[i];
    if (match(current)) {
      const path = [];
      let v = current;
      while (previous.get(v)) {
        const e = previous.get(v);
        path.push(e);
        v = e.from;
      }
      return path.reverse();
    }
    for (const e of map.get(current) ?? []) {
      if ((!allowed || allowed.has(e.to)) && !previous.has(e.to)) {
        previous.set(e.to, e);
        q.push(e.to);
      }
    }
  }
  return null;
}
function cycles(vertices, edges, graph, code) {
  const map = adjacency(vertices, edges),
    issues = [];
  for (const group of stronglyConnected(vertices, edges)) {
    const start = group[0],
      members = new Set(group);
    if (group.length === 1 && !map.get(start).some((e) => e.to === start)) continue;
    const first = map.get(start).find((e) => members.has(e.to));
    const tail = pathTo(map, first.to, (v) => v === start, members);
    if (tail === null) throw Error('SCC witness invariant failed');
    issues.push({ code, graph, from: start, members: group, chain: [first, ...tail] });
  }
  return issues;
}
function closureTarget(start, target) {
  const a = classify(start),
    b = classify(target);
  if (a.owner === 'engine') return b.owner !== 'engine';
  if (a.owner === 'game') return !['game', 'engine'].includes(b.owner);
  if (a.owner === 'core') return b.owner !== 'core';
  if (a.owner === 'app' && a.layer === 'shared')
    return b.owner === 'app' && ['features', 'stores', 'domain'].includes(b.layer);
  return false;
}
export function analyzeDependencyGraph(scan) {
  const vertices = new Set(scan.files),
    issues = [...scan.issues];
  const project = [];
  for (const e of scan.edges) {
    if (e.external || !e.to) continue;
    if (!vertices.has(e.from) || !vertices.has(e.to)) {
      if (e.allowed)
        issues.push({ code: 'GRAPH_TARGET_UNSCANNED', from: e.from, to: e.to, edge: e });
      continue;
    }
    if (!['runtime', 'type'].includes(e.kind)) {
      issues.push({ code: 'GRAPH_EDGE_KIND', from: e.from, edge: e });
      continue;
    }
    // Include resolved forbidden edges for diagnostics; never treat them as permitted.
    project.push(e);
  }
  const metrics = {};
  for (const [graph, edges] of [
    ['runtime', project.filter((e) => e.kind === 'runtime')],
    ['type-inclusive', project],
  ]) {
    const map = adjacency(vertices, edges);
    const fileCycles = cycles(vertices, edges, graph, 'FILE_CYCLE');
    issues.push(...fileCycles);
    const owners = new Set([...vertices].map((v) => classify(v).owner));
    const ownerEdges = edges
      .map((e) => ({
        ...e,
        sourceFile: e.from,
        targetFile: e.to,
        from: classify(e.from).owner,
        to: classify(e.to).owner,
      }))
      .filter((e) => e.from !== e.to);
    const ownerCycles = cycles(owners, ownerEdges, graph, 'OWNER_CYCLE');
    issues.push(...ownerCycles);
    let closureViolations = 0;
    for (const start of [...vertices].sort()) {
      const chain = pathTo(map, start, (v) => v !== start && closureTarget(start, v));
      if (chain) {
        closureViolations++;
        issues.push({ code: 'FORBIDDEN_CLOSURE', graph, from: start, to: chain.at(-1).to, chain });
      }
    }
    metrics[graph] = {
      vertices: vertices.size,
      edges: edges.length,
      fileCycles: fileCycles.length,
      ownerCycles: ownerCycles.length,
      closureViolations,
    };
  }
  return {
    files: scan.files,
    edges: scan.edges,
    issues,
    metrics,
    status: issues.length ? 'FAIL' : vertices.size ? 'PROJECT_GRAPH_ONLY' : 'NOT_RUN',
  };
}
