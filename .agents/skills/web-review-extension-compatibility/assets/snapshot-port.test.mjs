import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { observePreferences } from './snapshot-port.ts';

function event() {
  const listeners = new Set();
  return {
    addListener: listener => listeners.add(listener),
    removeListener: listener => listeners.delete(listener),
    emit: (...args) => [...listeners].forEach(listener => listener(...args)),
    size: () => listeners.size
  };
}

function fakeRuntime() {
  const ports = [];
  return {
    ports,
    connect(options) {
      assert.deepEqual(options, { name: 'preferences-snapshot-v1' });
      const port = {
        onMessage: event(),
        onDisconnect: event(),
        requests: [],
        disconnectCalls: 0,
        postMessage(message) { this.requests.push(message); },
        disconnect() { this.disconnectCalls++; }
      };
      ports.push(port);
      return port;
    }
  };
}

test('reconnects with a new read and never consumes a stale Port reply', async () => {
  const runtime = fakeRuntime();
  const states = [];
  const dispose = observePreferences(runtime, state => states.push(state), [0]);
  try {
    const first = runtime.ports[0];
    const snapshot = { kind: 'preferences-snapshot', enabled: true };
    first.onMessage.emit({ ...snapshot, enabled: 'true' });
    assert.deepEqual(states.at(-1), { status: 'connecting' });
    first.onMessage.emit(snapshot);
    assert.deepEqual(states.at(-1), { status: 'ready', enabled: true });

    first.onDisconnect.emit();
    first.onDisconnect.emit();
    first.onMessage.emit(snapshot);
    assert.deepEqual(states.at(-1), { status: 'connecting' });
    await delay(0);

    const second = runtime.ports[1];
    assert.equal(runtime.ports.length, 2);
    assert.deepEqual(second.requests, [{ kind: 'read-preferences' }]);
    second.onMessage.emit({ ...snapshot, enabled: false });
    assert.deepEqual(states.at(-1), { status: 'ready', enabled: false });
    dispose();
    assert.equal(second.onMessage.size(), 0);
    assert.equal(second.onDisconnect.size(), 0);
    assert.equal(second.disconnectCalls, 1);
  } finally {
    dispose();
  }
});

test('disposing between attempts cancels reconnection', async () => {
  const runtime = fakeRuntime();
  const dispose = observePreferences(runtime, () => {}, [0]);
  runtime.ports[0].onDisconnect.emit();
  dispose();
  await delay(0);
  assert.equal(runtime.ports.length, 1);
});

test('failed connections stop when the retry budget is exhausted', async () => {
  const states = [];
  const runtime = { connect() { throw new Error('Extension context unavailable'); } };
  const dispose = observePreferences(runtime, state => states.push(state), [0]);
  try {
    await delay(0);
    assert.deepEqual(states.at(-1), { status: 'unavailable' });
  } finally {
    dispose();
  }
});
