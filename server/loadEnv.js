/**
 * 从 server/.env 加载环境变量（不依赖启动时的 cwd）。
 * Node --env-file 在部分启动方式下可能读不到 .env；此处用绝对路径兜底。
 * .env 中的 DEEPSEEK_* 始终覆盖同名系统变量，避免旧的全局环境变量干扰。
 */
import { existsSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const dir = dirname(fileURLToPath(import.meta.url));
const envPath = join(dir, '.env');

if (!existsSync(envPath)) {
  console.warn(`[StreamBench] 未找到 ${envPath}，请复制 .env.example 后配置`);
} else {
  const content = readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key.startsWith('DEEPSEEK_') || key === 'PORT') {
      process.env[key] = value;
    } else if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}
