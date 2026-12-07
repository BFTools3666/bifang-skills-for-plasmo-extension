type Port = {
  postMessage(message: { kind: 'read-preferences' }): void;
  disconnect(): void;
  onMessage: {
    addListener(listener: (message: unknown) => void): void;
    removeListener(listener: (message: unknown) => void): void;
  };
  onDisconnect: {
    addListener(listener: () => void): void;
    removeListener(listener: () => void): void;
  };
};

type Runtime = {
  connect(options: { name: string }): Port;
  readonly lastError?: { message?: string };
};

export type SnapshotState =
  | { status: 'ready'; enabled: boolean }
  | { status: 'connecting' | 'unavailable' };

export function observePreferences(
  runtime: Runtime,
  publish: (state: SnapshotState) => void,
  retryDelays = [250, 1_000, 4_000]
): () => void {
  let disposed = false;
  let attempts = 0;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let closePort = () => {};

  function retry() {
    if (disposed) return;
    const delay = retryDelays[attempts++];
    if (delay === undefined) {
      publish({ status: 'unavailable' });
      return;
    }
    publish({ status: 'connecting' });
    retryTimer = setTimeout(open, delay);
  }

  function open() {
    if (disposed) return;
    let port: Port;
    try {
      port = runtime.connect({ name: 'preferences-snapshot-v1' });
    } catch {
      retry();
      return;
    }

    let listening = true;
    const responseTimer = setTimeout(restart, 3_000);

    function detach() {
      if (!listening) return false;
      listening = false;
      clearTimeout(responseTimer);
      port.onMessage.removeListener(onMessage);
      port.onDisconnect.removeListener(onDisconnect);
      return true;
    }

    function restart() {
      if (detach()) {
        port.disconnect();
        retry();
      }
    }

    function onDisconnect() {
      void runtime.lastError;
      if (detach()) retry();
    }

    function onMessage(message: unknown) {
      if (!listening || typeof message !== 'object' || message === null) return;
      if ('kind' in message && message.kind === 'preferences-snapshot' &&
          'enabled' in message && typeof message.enabled === 'boolean') {
        attempts = 0;
        clearTimeout(responseTimer);
        publish({ status: 'ready', enabled: message.enabled });
      }
    }

    closePort = () => {
      if (detach()) port.disconnect();
    };
    port.onMessage.addListener(onMessage);
    port.onDisconnect.addListener(onDisconnect);
    try {
      port.postMessage({ kind: 'read-preferences' });
    } catch {
      restart();
    }
  }

  publish({ status: 'connecting' });
  open();

  return () => {
    disposed = true;
    clearTimeout(retryTimer);
    closePort();
  };
}
