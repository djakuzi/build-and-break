// TR02.6: opt-in isolated host, never a normal application entry or test runner.
// A separate privileged launcher must attest the kernel firewall, namespace,
// mount/socket isolation and pinned scratch artifacts before calling this module.
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { assertLabRuntimeIsolation } from './tr02LabIsolation.mjs';
import { validateLabProfile } from './tr02LabProfile.mjs';
import { attachLabRelay } from './tr02LabRelay.mjs';

const expectedBrowser = '159.0.8154.6';
const maxAssets = 64;
const maxAssetBytes = 8 * 1024 * 1024;
const forward = Object.freeze([0, 17, 128, 255]);
const reverse = Object.freeze([255, 128, 17, 0]);

function requireFact(condition, code) {
  if (!condition) throw new Error('TR02_HOST_' + code);
}

function bounded(promise, deadline, code) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(
        () => reject(new Error('TR02_HOST_' + code)),
        Math.max(0, deadline - performance.now()),
      );
    }),
  ]).finally(() => clearTimeout(timer));
}

function checkLauncherProof(proof, isolation) {
  // This is a prerequisite record from the privileged launcher, not a way for
  // this process to independently prove firewall/mount/artifact enforcement.
  requireFact(
    proof &&
      proof.namespace === isolation.expectedNamespace &&
      proof.firewallDefaultDrop === true &&
      proof.reservedRouteDenied === true &&
      proof.hostSocketsHidden === true &&
      proof.pinnedArtifactsVerified === true &&
      proof.nativeObservationArmed === true,
    'LAUNCHER_PROOF',
  );
}

function readAssets(directory) {
  const assets = new Map();
  let total = 0;
  requireFact(lstatSync(directory).isDirectory(), 'ASSET_ROOT');

  function add(relative, mime, url) {
    const file = join(directory, relative);
    const stat = lstatSync(file);
    requireFact(stat.isFile() && assets.size < maxAssets, 'ASSET_FILE');
    requireFact(stat.size > 0 && total + stat.size <= maxAssetBytes, 'ASSET_CAP');
    const data = readFileSync(file);
    requireFact(data.length === stat.size, 'ASSET_CHANGED');
    total += data.length;
    assets.set(url, { data, mime });
  }

  requireFact(readdirSync(directory).sort().join(',') === 'assets,index.html', 'ASSET_LAYOUT');
  requireFact(lstatSync(join(directory, 'assets')).isDirectory(), 'ASSET_DIRECTORY');
  add('index.html', 'text/html; charset=utf-8', '/fixture');
  for (const name of readdirSync(join(directory, 'assets')).sort()) {
    requireFact(/^[A-Za-z0-9_-]+\.js$/.test(name), 'ASSET_NAME');
    add('assets/' + name, 'text/javascript; charset=utf-8', '/assets/' + name);
  }
  requireFact(assets.size >= 2, 'ASSET_COUNT');
  return assets;
}

function profileFor(port) {
  return validateLabProfile(
    {
      profileId: 'tr02-loopback-host-v1',
      appId: 'rivet-paradox:tr02:discovery-v1',
      identity: 'none',
      maxUsers: 2,
      maxReceiveBytes: 4194304,
      trickleIce: true,
      relayConfig: {
        urls: ['ws://127.0.0.1:' + port + '/relay'],
        warnOnRelayFailure: false,
      },
      rtcConfig: { iceServers: [], iceTransportPolicy: 'all' },
    },
    port,
  );
}

const sameBytes = (actual, expected) =>
  Array.isArray(actual) &&
  actual.length === expected.length &&
  expected.every((value, index) => actual[index] === value);

const validSelf = (self, admin) =>
  self &&
  typeof self.peerId === 'string' &&
  self.peerId.length > 0 &&
  typeof self.userId === 'string' &&
  self.userId.length > 0 &&
  typeof self.roomId === 'string' &&
  self.roomId.length > 0 &&
  self.isAdmin === admin;

async function invoke(page, method, input, deadline) {
  return bounded(
    page.evaluate(({ name, value }) => globalThis.tr02Lab[name](value), {
      name: method,
      value: input,
    }),
    deadline,
    'BROWSER_CALL_TIMEOUT',
  );
}

// Two launch calls, not two contexts in one shared browser. External launcher
// must independently observe process identities and namespace membership.
async function launchPeer(chromium, origin, assets, counters, browsers, deadline) {
  requireFact(performance.now() < deadline, 'DEADLINE');
  const browser = await chromium.launch({
    headless: true,
    chromiumSandbox: true,
    timeout: Math.max(1, Math.min(15000, deadline - performance.now())),
  });
  browsers.push(browser);
  requireFact(browser.version() === expectedBrowser, 'BROWSER_VERSION');
  const context = await bounded(
    browser.newContext({ serviceWorkers: 'block' }),
    deadline,
    'CONTEXT_TIMEOUT',
  );
  const relayUrl = origin.replace('http:', 'ws:') + '/relay';
  const allowed = new Set([...assets.keys()].map((path) => origin + path));
  await bounded(
    context.route('**/*', (route) => {
      const request = route.request();
      if (request.method() !== 'GET' || !allowed.has(request.url())) {
        counters.unexpectedHttp++;
        return route.abort();
      }
      counters.allowedHttp++;
      return route.continue();
    }),
    deadline,
    'ROUTE_TIMEOUT',
  );
  const page = await bounded(context.newPage(), deadline, 'PAGE_TIMEOUT');
  page.on('websocket', (socket) => {
    if (socket.url() === relayUrl) counters.allowedWs++;
    else counters.unexpectedWs++;
  });
  page.on('pageerror', () => counters.pageErrors++);
  await page.goto(origin + '/fixture', {
    waitUntil: 'load',
    timeout: Math.max(1, Math.min(10000, deadline - performance.now())),
  });
  await page.waitForFunction(() => Boolean(globalThis.tr02Lab), null, {
    timeout: Math.max(1, Math.min(5000, deadline - performance.now())),
  });
  return page;
}

export async function runLabHost({ isolation, launcherProof, distDirectory }) {
  // Do not import Playwright, bind sockets, or load a browser before both
  // preconditions. No default namespace or external provider fallback.
  const isolationFacts = assertLabRuntimeIsolation(isolation);
  checkLauncherProof(launcherProof, isolation);
  const assets = readAssets(distDirectory);
  const { chromium } = await import('playwright');
  const counters = {
    allowedHttp: 0,
    unexpectedHttp: 0,
    allowedWs: 0,
    unexpectedWs: 0,
    pageErrors: 0,
  };
  const browsers = [];
  const pages = [];
  const roomCloses = [];
  const browserCloses = [];
  let server;
  let relay;
  let activeRelay = null;
  let beforeContainment;
  let afterContainment;
  let serverClosed = false;
  let failure = null;
  let exchange = null;
  let phase = 'http';
  const deadline = performance.now() + 30000;

  try {
    server = createServer({ maxHeaderSize: 8192, requestTimeout: 5000 }, (request, response) => {
      const asset = assets.get(request.url);
      if (request.method !== 'GET' || !asset) {
        counters.unexpectedHttp++;
        response.writeHead(404, { 'Content-Length': 0, Connection: 'close' });
        response.end();
        return;
      }
      response.writeHead(200, {
        'Content-Type': asset.mime,
        'Content-Length': asset.data.length,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      });
      response.end(asset.data);
    });
    server.listen(0, '127.0.0.1');
    await bounded(once(server, 'listening'), deadline, 'LISTEN_TIMEOUT');
    relay = attachLabRelay(server);
    const port = server.address().port;
    const origin = 'http://127.0.0.1:' + port;
    const profile = profileFor(port);

    phase = 'browser-launch';
    const creator = await launchPeer(chromium, origin, assets, counters, browsers, deadline);
    pages.push(creator);
    const guest = await launchPeer(chromium, origin, assets, counters, browsers, deadline);
    pages.push(guest);
    requireFact(browsers.length === 2 && browsers[0] !== browsers[1], 'BROWSER_OWNERS');

    phase = 'creator-open';
    const password = randomBytes(32).toString('hex');
    const roomId = randomBytes(24).toString('hex');
    const creatorSelf = await invoke(
      creator,
      'open',
      { profile, password, roomId, role: 'creator' },
      deadline,
    );
    requireFact(validSelf(creatorSelf, true), 'CREATOR_SELF');
    phase = 'guest-open';
    const guestSelf = await invoke(
      guest,
      'open',
      { profile, password, roomId: creatorSelf.roomId, role: 'guest' },
      deadline,
    );
    requireFact(
      validSelf(guestSelf, false) &&
        creatorSelf.roomId === guestSelf.roomId &&
        creatorSelf.peerId !== guestSelf.peerId &&
        creatorSelf.userId !== guestSelf.userId,
      'GUEST_SELF',
    );
    phase = 'bind';
    const bound = await Promise.all([
      invoke(creator, 'bind', guestSelf, deadline),
      invoke(guest, 'bind', creatorSelf, deadline),
    ]);
    requireFact(
      bound.every((value) => value === true),
      'BIND',
    );

    phase = 'binary-exchange';
    const sentForward = await invoke(creator, 'send', forward, deadline);
    const gotForward = await invoke(guest, 'receive', null, deadline);
    const sentReverse = await invoke(guest, 'send', reverse, deadline);
    const gotReverse = await invoke(creator, 'receive', null, deadline);
    requireFact(sentForward.settled && sentReverse.settled, 'SEND_SETTLEMENT');
    requireFact(sameBytes(gotForward, forward) && sameBytes(gotReverse, reverse), 'RECEIVE_BYTES');

    phase = 'native-route';
    const routes = await Promise.all(pages.map((page) => invoke(page, 'route', null, deadline)));
    const snapshots = await Promise.all(
      pages.map((page) => invoke(page, 'snapshot', null, deadline)),
    );
    activeRelay = relay.snapshot();
    exchange = {
      distinctEndpoints: true,
      settledSends: 2,
      exactReceives: 2,
      routes,
      snapshots,
    };
    requireFact(
      routes.every((route) => route.observed && route.hostOnly && route.udp),
      'SELECTED_PAIR',
    );
    requireFact(
      snapshots.every(
        (item) =>
          item.ready &&
          item.peers === 1 &&
          item.errors === 0 &&
          item.joins > 0 &&
          item.received === 1 &&
          !item.pending,
      ),
      'BROWSER_STATE',
    );
    phase = 'relay-evidence';
    requireFact(
      counters.allowedWs === 2 &&
        activeRelay.wire.sockets === 2 &&
        activeRelay.wire.rejected === 0 &&
        activeRelay.wire.protocolErrors === 0 &&
        activeRelay.relay.peers === 2 &&
        activeRelay.relay.subscriptions >= 2 &&
        activeRelay.relay.events > 0 &&
        activeRelay.relay.deliveries > 0 &&
        activeRelay.relay.rejected === 0 &&
        activeRelay.relay.sendFailures === 0,
      'RELAY_ACTIVITY',
    );
    phase = 'exchange-complete';
  } catch (error) {
    // Third-party error strings can include room IDs, addresses or credentials.
    failure = /^TR02_HOST_[A-Z_]+$/.test(error?.message)
      ? error.message
      : 'TR02_HOST_RUNTIME_FAILED';
  } finally {
    const cleanupDeadline = performance.now() + 5000;
    for (const page of pages) {
      try {
        roomCloses.push(await invoke(page, 'close', null, cleanupDeadline));
      } catch {
        roomCloses.push({ settled: false });
      }
    }
    // Give actual WebSocket close notifications a bounded opportunity to arrive
    // after leave, before closing Chromium or destroying any fixture socket.
    // Preserve the pre-containment observation even if forced cleanup follows.
    if (relay) {
      const grace = Math.min(cleanupDeadline - 1000, performance.now() + 1000);
      while (performance.now() < grace && relay.snapshot().wire.sockets !== 0) {
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
    }
    beforeContainment = relay?.snapshot() ?? null;
    for (const browser of browsers) {
      try {
        await bounded(browser.close(), cleanupDeadline, 'BROWSER_CLOSE_TIMEOUT');
        browserCloses.push(!browser.isConnected());
      } catch {
        browserCloses.push(false);
      }
    }
    if (relay) {
      try {
        await bounded(relay.stop(), cleanupDeadline, 'RELAY_CLOSE_TIMEOUT');
      } catch {
        failure ??= 'TR02_HOST_RELAY_CLOSE_FAILED';
      }
      afterContainment = relay.snapshot();
    }
    if (server) {
      try {
        const closed = new Promise((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
        server.closeAllConnections();
        await bounded(closed, cleanupDeadline, 'HTTP_CLOSE_TIMEOUT');
        serverClosed = true;
      } catch {
        failure ??= 'TR02_HOST_HTTP_CLOSE_FAILED';
      }
    }
  }

  const logicalCleanup =
    roomCloses.length === 2 &&
    roomCloses.every((item) => item.settled && !item.pending && item.peers === 0);
  const gracefulRelayCleanup =
    beforeContainment?.wire.sockets === 0 &&
    beforeContainment?.relay.peers === 0 &&
    beforeContainment?.relay.subscriptions === 0 &&
    beforeContainment?.relay.topics === 0;
  const containment =
    browserCloses.length === 2 &&
    browserCloses.every(Boolean) &&
    serverClosed &&
    afterContainment?.wire.sockets === 0 &&
    afterContainment?.relay.peers === 0 &&
    afterContainment?.relay.subscriptions === 0 &&
    afterContainment?.relay.topics === 0;
  if (!logicalCleanup || !gracefulRelayCleanup || !containment)
    failure ??= 'TR02_HOST_CLEANUP_UNPROVEN';
  if (counters.unexpectedHttp || counters.unexpectedWs || counters.pageErrors)
    failure ??= 'TR02_HOST_UNEXPECTED_BROWSER_ACTIVITY';
  // This record never claims LAB09 or native release. A separate privileged
  // observer must reconcile actual packet/process evidence, even on failure.
  return {
    status: failure ? 'FAIL' : 'OBSERVED',
    failure,
    phase,
    isolation: isolationFacts,
    counters,
    exchange,
    roomCloses,
    browserCloses,
    activeRelay,
    beforeContainment,
    afterContainment,
    serverClosed,
    logicalCleanup,
    gracefulRelayCleanup,
    containment,
    nativeEgress: 'UNVERIFIED_BY_HOST_MODULE',
    nativeRelease: 'UNVERIFIED_BY_HOST_MODULE',
  };
}
