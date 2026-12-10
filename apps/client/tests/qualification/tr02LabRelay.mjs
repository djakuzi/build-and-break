// TR02.5 / LAB04–05: bounded ephemeral Nostr subset, not a production relay.
import { createHash } from 'node:crypto';
import { attachLabWebSocket } from './tr02LabWebSocket.mjs';

const maxMessage = 128 * 1024;
const maxTopics = 250;
const maxSubscriptions = 4;
const maxPeers = 2;
const maxCommands = 8192;
const maxEvents = 4096;

const exact = (value, keys) =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.keys(value).length === keys.length &&
  keys.every((key) => Object.hasOwn(value, key));
const integer = (value) => Number.isSafeInteger(value) && value >= 0;
const kind = (value) => integer(value) && value >= 20000 && value <= 29999;
const topic = (value) => typeof value === 'string' && value.length > 0 && value.length <= 256;
const subId = (value) => typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value);
const hex64 = (value) => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);
const hex128 = (value) => typeof value === 'string' && /^[0-9a-f]{128}$/.test(value);
const uniqueList = (value, predicate) =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.length <= maxTopics &&
  value.every(predicate) &&
  new Set(value).size === value.length;

function filterFrom(value) {
  if (
    !exact(value, ['kinds', 'since', '#x']) ||
    !uniqueList(value.kinds, kind) ||
    !integer(value.since) ||
    !uniqueList(value['#x'], topic)
  )
    return null;
  return { kinds: new Set(value.kinds), since: value.since, topics: new Set(value['#x']) };
}

function eventValid(value) {
  if (
    !exact(value, ['id', 'pubkey', 'created_at', 'kind', 'tags', 'content', 'sig']) ||
    !hex64(value.id) ||
    !hex64(value.pubkey) ||
    !hex128(value.sig) ||
    !integer(value.created_at) ||
    !kind(value.kind) ||
    !Array.isArray(value.tags) ||
    value.tags.length !== 1 ||
    !Array.isArray(value.tags[0]) ||
    value.tags[0].length !== 2 ||
    value.tags[0][0] !== 'x' ||
    !topic(value.tags[0][1]) ||
    typeof value.content !== 'string'
  )
    return false;
  const canonical = JSON.stringify([
    0,
    value.pubkey,
    value.created_at,
    value.kind,
    value.tags,
    value.content,
  ]);
  return createHash('sha256').update(canonical, 'utf8').digest('hex') === value.id;
}

// Only the pinned SDK's one-filter REQ and one x-tag event shape is admitted.
// Event ID is checked independently; signature shape is NOT authentication.
// No historical replay, event persistence, peer IDs or SDK state retained here.
export function createLabRelay() {
  const peers = new Map();
  let stopped = false;
  let commands = 0;
  let events = 0;
  let rejected = 0;
  let deliveries = 0;
  let sendFailures = 0;

  function disconnect(peer) {
    peers.delete(peer);
  }

  function reject(peer) {
    rejected++;
    disconnect(peer);
    peer.close();
  }

  function send(peer, message) {
    const text = JSON.stringify(message);
    if (Buffer.byteLength(text) <= maxMessage && peer.sendText(text)) return true;
    sendFailures++;
    disconnect(peer);
    peer.close();
    return false;
  }

  function receive(peer, text) {
    if (stopped || commands >= maxCommands) {
      reject(peer);
      return;
    }
    commands++;
    if (typeof text !== 'string' || Buffer.byteLength(text) > maxMessage) {
      reject(peer);
      return;
    }
    let message;
    try {
      message = JSON.parse(text);
    } catch {
      reject(peer);
      return;
    }
    if (!Array.isArray(message)) {
      reject(peer);
      return;
    }
    let subscriptions = peers.get(peer);
    if (!subscriptions) {
      if (peers.size >= maxPeers) {
        reject(peer);
        return;
      }
      subscriptions = new Map();
      peers.set(peer, subscriptions);
    }

    const [command, arg, value] = message;
    if (command === 'REQ' && message.length === 3 && subId(arg)) {
      const filter = filterFrom(value);
      if (!filter || (!subscriptions.has(arg) && subscriptions.size >= maxSubscriptions)) {
        reject(peer);
        return;
      }
      subscriptions.set(arg, filter);
      send(peer, ['EOSE', arg]);
      return;
    }
    if (command === 'CLOSE' && message.length === 2 && subId(arg)) {
      subscriptions.delete(arg);
      return;
    }
    if (command !== 'EVENT' || message.length !== 2 || !eventValid(arg) || events >= maxEvents) {
      reject(peer);
      return;
    }
    // Reserve the entire output envelope before acknowledgement or fanout.
    // 64 characters is the largest accepted subscription ID.
    if (Buffer.byteLength(JSON.stringify(['EVENT', 'a'.repeat(64), arg])) > maxMessage) {
      reject(peer);
      return;
    }
    events++;
    if (!send(peer, ['OK', arg.id, true, ''])) return;
    for (const [recipient, filters] of peers) {
      for (const [id, filter] of filters) {
        if (
          filter.kinds.has(arg.kind) &&
          arg.created_at >= filter.since &&
          filter.topics.has(arg.tags[0][1])
        ) {
          if (!send(recipient, ['EVENT', id, arg])) break;
          deliveries++;
        }
      }
    }
  }

  return Object.freeze({
    receive,
    disconnect,
    snapshot() {
      let subscriptions = 0;
      let topics = 0;
      for (const filters of peers.values()) {
        subscriptions += filters.size;
        for (const filter of filters.values()) topics += filter.topics.size;
      }
      return {
        peers: peers.size,
        subscriptions,
        topics,
        commands,
        events,
        rejected,
        deliveries,
        sendFailures,
      };
    },
    stop() {
      stopped = true;
      for (const peer of peers.keys()) peer.close();
      peers.clear();
    },
  });
}

// HTTP ownership stays with the caller; upgraded socket containment is awaited.
export function attachLabRelay(server) {
  const relay = createLabRelay();
  const wire = attachLabWebSocket(server, relay.receive, relay.disconnect);
  return Object.freeze({
    snapshot: () => ({ relay: relay.snapshot(), wire: wire.snapshot() }),
    stop() {
      relay.stop();
      return wire.stop();
    },
  });
}
