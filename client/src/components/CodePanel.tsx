import { useMemo, useState } from 'react';
import { Highlight, themes } from 'prism-react-renderer';

interface CodePanelProps {
  title: string;
  filename: string;
  code: string;
  /** 需要高亮标注的行号（1-based） */
  highlightLines?: number[];
}

export default function CodePanel({
  title,
  filename,
  code,
  highlightLines = [],
}: CodePanelProps) {
  const [copied, setCopied] = useState(false);
  const highlightSet = useMemo(
    () => new Set(highlightLines),
    [highlightLines],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className='code-panel'>
      <div className='code-panel-header'>
        <div>
          <div className='code-panel-title'>{title}</div>
          <div className='code-panel-filename'>{filename}</div>
        </div>
        <button type='button' className='code-copy-btn' onClick={handleCopy}>
          {copied ? '已复制' : '复制代码'}
        </button>
      </div>
      <div className='code-panel-body'>
        <Highlight theme={themes.github} code={code.trim()} language='tsx'>
          {({ className, style, tokens, getLineProps, getTokenProps }) => (
            <pre className={className} style={{ ...style, margin: 0 }}>
              <code>
                {tokens.map((line, i) => {
                  const lineNo = i + 1;
                  const highlighted = highlightSet.has(lineNo);
                  return (
                    <div
                      key={i}
                      {...getLineProps({ line })}
                      className={`code-line ${highlighted ? 'code-line-highlight' : ''}`}
                    >
                      <span className='code-line-no'>{lineNo}</span>
                      <span className='code-line-content'>
                        {line.map((token, key) => (
                          <span key={key} {...getTokenProps({ token })} />
                        ))}
                      </span>
                    </div>
                  );
                })}
              </code>
            </pre>
          )}
        </Highlight>
      </div>
    </div>
  );
}
