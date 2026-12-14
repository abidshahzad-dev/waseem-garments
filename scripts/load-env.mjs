// Loads .env.local and .env (if present) into process.env without printing anything.
// Values already set in the shell win.
import { existsSync } from 'node:fs';

export function loadEnv() {
  for (const file of ['.env.local', '.env']) {
    if (existsSync(file)) process.loadEnvFile(file);
  }
}

export const firstEnv = (...names) => names.map((n) => process.env[n]?.trim()).find(Boolean) ?? '';
