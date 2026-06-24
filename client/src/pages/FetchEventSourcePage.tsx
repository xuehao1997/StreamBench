import ChatView from '@/components/ChatView';
import { createFetchEventSourceStream } from '@/lib/createFetchEventSourceStream';

export default function FetchEventSourcePage() {
  return (
    <ChatView
      title='@microsoft/fetch-event-source'
      badge='fetch-event-source + 节流'
      subtitle='POST /api/chat/fetch，MessageThrottler 批量节流'
      start={createFetchEventSourceStream}
    />
  );
}
