export function debugLog(
  message: string,
  data?: unknown,
  opts: { debug?: boolean } = {},
): void {
  if (opts.debug !== true) return;
  const suffix = data !== undefined ? ` ${JSON.stringify(data)}` : "";
  process.stderr.write(`[debug] ${message}${suffix}\n`);
}
