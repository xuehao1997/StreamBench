const ROWS = [
  {
    dim: '请求方法',
    eventSource: '只支持 GET',
    fetchEs: '支持 POST / PUT 等，可传 JSON body',
    esGood: false,
    fetchGood: true,
  },
  {
    dim: '传参方式',
    eventSource: '只能拼 query，长文本/敏感信息会暴露在 URL',
    fetchEs: 'body 传参，适合长 prompt 与复杂参数',
    esGood: false,
    fetchGood: true,
  },
  {
    dim: '自定义请求头',
    eventSource: '不支持（无法加 Authorization）',
    fetchEs: '任意 header，方便带 token 鉴权',
    esGood: false,
    fetchGood: true,
  },
  {
    dim: '自动重连',
    eventSource: '浏览器原生自带',
    fetchEs: '库默认会重试，需自行控制关闭',
    esGood: true,
    fetchGood: false,
  },
  {
    dim: '后台标签页',
    eventSource: '浏览器可能限流连接',
    fetchEs: 'openWhenHidden 可保持连接',
    esGood: false,
    fetchGood: true,
  },
  {
    dim: '依赖',
    eventSource: '零依赖，浏览器原生 API',
    fetchEs: '需引入 @microsoft/fetch-event-source',
    esGood: true,
    fetchGood: false,
  },
  {
    dim: '中断请求',
    eventSource: 'EventSource.close()',
    fetchEs: 'AbortController，更标准',
    esGood: false,
    fetchGood: true,
  },
  {
    dim: '封装复杂度',
    eventSource: '需自封装 SSEClient（重连/节流/自定义事件）',
    fetchEs: '库处理收发，自行补 MessageThrottler 节流',
    esGood: false,
    fetchGood: false,
  },
] as const;

export default function ComparisonTable() {
  return (
    <section className='compare-section'>
      <h2 className='section-title'>方案对比</h2>
      <p className='section-desc'>
        EventSource 适合只读 GET、无需鉴权头的简单推送；fetch-event-source
        更适合真实 AI 对话（POST + JSON + 自定义头）。
      </p>
      <div className='compare-table-wrap'>
        <table className='compare-table'>
          <thead>
            <tr>
              <th>维度</th>
              <th>原生 EventSource</th>
              <th>@microsoft/fetch-event-source</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.dim}>
                <td className='dim'>{row.dim}</td>
                <td
                  className={
                    row.esGood ? 'good' : row.fetchGood ? 'neutral' : 'warn'
                  }
                >
                  {row.eventSource}
                </td>
                <td
                  className={
                    row.fetchGood ? 'good' : row.esGood ? 'neutral' : 'warn'
                  }
                >
                  {row.fetchEs}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
