import { fetchEventSource } from '@microsoft/fetch-event-source';
import type { StreamController, StreamHandlers } from '@/components/ChatView';
import { MessageThrottler } from '@/lib/MessageThrottler';

export function createFetchEventSourceStream({
  message,
  emitIntervalMs,
  handlers,
}: {
  message: string;
  emitIntervalMs: number;
  handlers: StreamHandlers;
}): StreamController {
  const ctrl = new AbortController();
  let done = false;

  const throttler = new MessageThrottler<string>(emitIntervalMs, (items) => {
    handlers.onDelta(items.join(''));
  });

  const finishError = (msg: string) => {
    if (done) return;
    done = true;
    throttler.flush();
    handlers.onError(msg);
  };

  fetchEventSource('/api/chat/fetch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
    signal: ctrl.signal,
    openWhenHidden: true,
    onopen: async (res) => {
      if (res.ok) {
        handlers.onOpen?.();
        return;
      }
      throw new Error(`HTTP ${res.status}`);
    },
    onmessage: (ev) => {
      if (ev.event === 'server_error') {
        let msg = 'DeepSeek 出错';
        try {
          msg = JSON.parse(ev.data).message || msg;
        } catch {
          // ignore
        }
        finishError(msg);
        ctrl.abort();
        return;
      }

      if (ev.data === '[DONE]') {
        done = true;
        throttler.flush();
        ctrl.abort();
        handlers.onDone();
        return;
      }

      try {
        const json = JSON.parse(ev.data) as { content?: string };
        if (json.content) throttler.enqueue(json.content);
      } catch {
        // ignore
      }
    },
    onclose: () => {
      if (done) return;
      done = true;
      throttler.flush();
      handlers.onDone();
    },
    onerror: (err) => {
      if (!done) finishError(err?.message || '连接出错');
      throw err;
    },
  }).catch(() => {});

  return {
    abort: () => {
      done = true;
      throttler.dispose();
      ctrl.abort();
    },
  };
}
