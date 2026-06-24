import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { StreamController, StreamHandlers, StreamStatus } from '@/components/ChatView';

export interface StreamRequest {
  id: number;
  message: string;
}

export interface StreamStats {
  deltaCalls: number;
  renderCalls: number;
}

interface StreamPanelProps {
  title: string;
  badge: string;
  subtitle: string;
  emitIntervalMs: number;
  request: StreamRequest | null;
  start: (params: {
    message: string;
    emitIntervalMs: number;
    handlers: StreamHandlers;
  }) => StreamController;
  onStatsChange?: (stats: StreamStats) => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
  error?: boolean;
  durationMs?: number;
}

const STATUS_TEXT: Record<StreamStatus, string> = {
  idle: '空闲',
  connecting: '连接中',
  streaming: '输出中',
  done: '已完成',
  error: '出错',
};

export default function StreamPanel({
  title,
  badge,
  subtitle,
  emitIntervalMs,
  request,
  start,
  onStatsChange,
}: StreamPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<StreamStatus>('idle');
  const [stats, setStats] = useState<StreamStats>({
    deltaCalls: 0,
    renderCalls: 0,
  });

  const controllerRef = useRef<StreamController | null>(null);
  const startTimeRef = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastRequestIdRef = useRef(0);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  useEffect(() => {
    onStatsChange?.(stats);
  }, [stats, onStatsChange]);

  const appendDelta = useCallback((text: string) => {
    setStats((prev) => ({ ...prev, renderCalls: prev.renderCalls + 1 }));
    setMessages((prev) => {
      const next = [...prev];
      const last = next[next.length - 1];
      if (last && last.role === 'assistant') {
        next[next.length - 1] = { ...last, content: last.content + text };
      }
      return next;
    });
  }, []);

  const finishLast = useCallback((patch: Partial<ChatMessage>) => {
    setMessages((prev) => {
      const next = [...prev];
      const last = next[next.length - 1];
      if (last && last.role === 'assistant') {
        next[next.length - 1] = {
          ...last,
          streaming: false,
          durationMs: Date.now() - startTimeRef.current,
          ...patch,
        };
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!request || request.id === lastRequestIdRef.current) return;
    lastRequestIdRef.current = request.id;

    controllerRef.current?.abort();
    controllerRef.current = null;

    const message = request.message;
    setStatus('connecting');
    startTimeRef.current = Date.now();
    setStats({ deltaCalls: 0, renderCalls: 0 });

    setMessages((prev) => [
      ...prev,
      { role: 'user', content: message },
      { role: 'assistant', content: '', streaming: true },
    ]);

    controllerRef.current = start({
      message,
      emitIntervalMs,
      handlers: {
        onOpen: () => setStatus('streaming'),
        onDelta: (text) => {
          setStats((prev) => ({
            ...prev,
            deltaCalls: prev.deltaCalls + 1,
          }));
          setStatus('streaming');
          appendDelta(text);
        },
        onDone: () => {
          setStatus('done');
          finishLast({});
          controllerRef.current = null;
        },
        onError: (msg) => {
          setStatus('error');
          finishLast({ error: true, content: `⚠️ ${msg}` });
          controllerRef.current = null;
        },
      },
    });
  }, [appendDelta, emitIntervalMs, finishLast, request, start]);

  return (
    <div className='stream-panel'>
      <header className='stream-panel-header'>
        <div className='chat-title'>
          {title}
          <span className='badge'>{badge}</span>
          <span className={`status ${status}`}>{STATUS_TEXT[status]}</span>
        </div>
        <div className='chat-subtitle'>{subtitle}</div>
        <div className='stream-stats'>
          <span>onDelta 回调：{stats.deltaCalls} 次</span>
          <span>setState 渲染：{stats.renderCalls} 次</span>
          <span className='stream-stats-hint'>
            节流 {emitIntervalMs}ms 时，渲染次数通常少于回调次数
          </span>
        </div>
      </header>

      <div className='messages stream-panel-messages'>
        {messages.length === 0 ? (
          <div className='empty compact-empty'>
            <div>等待同步发送…</div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`row ${m.role}`}>
              <div className={`avatar ${m.role}`}>
                {m.role === 'user' ? '我' : 'AI'}
              </div>
              <div>
                <div
                  className={`bubble ${
                    m.streaming && m.content === '' ? 'cursor-blink' : ''
                  }`}
                >
                  {m.content}
                  {m.streaming && m.content !== '' && (
                    <span className='cursor-blink' />
                  )}
                </div>
                {m.role === 'assistant' && !m.streaming && m.content && (
                  <div className='meta'>
                    {m.error
                      ? '请求失败'
                      : `${m.content.length} 字 · 耗时 ${(
                          (m.durationMs ?? 0) / 1000
                        ).toFixed(1)}s`}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
