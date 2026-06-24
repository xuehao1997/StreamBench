import ChatView from '@/components/ChatView';
import { createEventSourceStream } from '@/lib/createEventSourceStream';

export default function EventSourcePage() {
  return (
    <ChatView
      title='原生 EventSource'
      badge='EventSource + SSEClient'
      subtitle='GET /api/chat/eventsource，SSEClient 内置 emitIntervalMs 节流'
      start={createEventSourceStream}
    />
  );
}
