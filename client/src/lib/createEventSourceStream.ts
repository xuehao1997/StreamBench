import { SSEClient } from '@/lib/SSEClient';
import type { StreamController, StreamHandlers } from '@/components/ChatView';

export function createEventSourceStream({
  message,
  emitIntervalMs,
  handlers,
}: {
  message: string;
  emitIntervalMs: number;
  handlers: StreamHandlers;
}): StreamController {
  const url = `/api/chat/eventsource?message=${encodeURIComponent(message)}`;
  let done = false;

  const client = new SSEClient<{ content?: string } | string>(url, {
    emitIntervalMs,
    autoReconnect: false,
    parseJson: true,
    onOpen: () => handlers.onOpen?.(),
    onMessage: ({ data }) => {
      if (data === '[DONE]') {
        done = true;
        client.close();
        handlers.onDone();
        return;
      }
      if (data && typeof data === 'object' && data.content) {
        handlers.onDelta(data.content);
      }
    },
    eventHandlers: {
      server_error: ({ data }) => {
        if (done) return;
        done = true;
        const msg =
          (data &&
            typeof data === 'object' &&
            (data as { message?: string }).message) ||
          'DeepSeek 出错';
        client.close();
        handlers.onError(msg);
      },
    },
    onError: () => {
      if (done) return;
      done = true;
      client.close();
      handlers.onError('连接中断');
    },
  });

  client.connect();

  return {
    abort: () => {
      done = true;
      client.close();
    },
  };
}
