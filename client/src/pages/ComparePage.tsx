import { useCallback, useState, type KeyboardEvent } from 'react';
import StreamPanel from '@/components/StreamPanel';
import CodePanel from '@/components/CodePanel';
import ComparisonTable from '@/components/ComparisonTable';
import { createEventSourceStream } from '@/lib/createEventSourceStream';
import { createFetchEventSourceStream } from '@/lib/createFetchEventSourceStream';

import sseClientCode from '@/lib/SSEClient.ts?raw';
import messageThrottlerCode from '@/lib/MessageThrottler.ts?raw';
import eventSourcePageCode from '@/lib/createEventSourceStream.ts?raw';
import fetchPageCode from '@/lib/createFetchEventSourceStream.ts?raw';

export default function ComparePage() {
  const [input, setInput] = useState('');
  const [emitIntervalMs, setEmitIntervalMs] = useState(80);
  const [request, setRequest] = useState<{ id: number; message: string } | null>(
    null,
  );
  const [sendId, setSendId] = useState(0);
  const [isBusy, setIsBusy] = useState(false);

  const handleSend = useCallback(() => {
    const message = input.trim();
    if (!message || isBusy) return;
    setInput('');
    setIsBusy(true);
    const nextId = sendId + 1;
    setSendId(nextId);
    setRequest({ id: nextId, message });
    // 两侧面板各自完成后会更新状态；这里给一个宽松窗口后允许再次发送
    setTimeout(() => setIsBusy(false), 500);
  }, [input, isBusy, sendId]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  return (
    <div className='compare-page'>
      <header className='compare-hero'>
        <h1>SSE 流式方案对比</h1>
        <p>
          同一问题同时驱动两种封装，对比传输能力、节流效果与源码实现。展示的代码来自项目真实文件（Vite
          ?raw 导入）。
        </p>
      </header>

      <section className='compare-section compare-toolbar-section'>
        <div className='shared-composer'>
          <div className='shared-composer-inner'>
            <textarea
              rows={2}
              placeholder='输入问题，将同时发送给左右两种 SSE 方案…（Enter 发送）'
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              className='btn btn-primary'
              onClick={handleSend}
              disabled={!input.trim()}
            >
              同步发送
            </button>
          </div>
          <div className='shared-toolbar'>
            <label className='toolbar-field'>
              节流间隔 emitIntervalMs(ms)
              <input
                type='number'
                min={0}
                max={1000}
                step={20}
                value={emitIntervalMs}
                onChange={(e) =>
                  setEmitIntervalMs(Number(e.target.value) || 0)
                }
              />
            </label>
            <span className='toolbar-field'>
              0 = 逐条实时；&gt;0 = 批量节流，观察下方「setState 渲染」次数差异
            </span>
          </div>
        </div>
      </section>

      <section className='compare-section'>
        <h2 className='section-title'>实时演示（同步发送）</h2>
        <div className='compare-dual'>
          <StreamPanel
            title='原生 EventSource'
            badge='GET + SSEClient'
            subtitle='EventSource 仅支持 GET，问题走 query；SSEClient 内置节流'
            emitIntervalMs={emitIntervalMs}
            request={request}
            start={createEventSourceStream}
          />
          <StreamPanel
            title='fetch-event-source'
            badge='POST + 节流器'
            subtitle='POST JSON body；MessageThrottler 复刻节流能力'
            emitIntervalMs={emitIntervalMs}
            request={request}
            start={createFetchEventSourceStream}
          />
        </div>
      </section>

      <ComparisonTable />

      <section className='compare-section'>
        <h2 className='section-title'>封装源码（真实文件）</h2>
        <p className='section-desc'>
          高亮行标注关键逻辑：节流入队、自定义错误事件、AbortController 中断等。
        </p>
        <div className='code-grid'>
          <CodePanel
            title='SSEClient 封装'
            filename='client/src/lib/SSEClient.ts'
            code={sseClientCode}
            highlightLines={[65, 79, 90, 155, 162]}
          />
          <CodePanel
            title='MessageThrottler 节流器'
            filename='client/src/lib/MessageThrottler.ts'
            code={messageThrottlerCode}
            highlightLines={[19, 22, 30]}
          />
          <CodePanel
            title='EventSource 页面封装'
            filename='client/src/lib/createEventSourceStream.ts'
            code={eventSourcePageCode}
            highlightLines={[13, 16, 32, 46]}
          />
          <CodePanel
            title='fetch-event-source 页面封装'
            filename='client/src/lib/createFetchEventSourceStream.ts'
            code={fetchPageCode}
            highlightLines={[17, 28, 41, 82]}
          />
        </div>
      </section>
    </div>
  );
}
