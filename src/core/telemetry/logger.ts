const isDev = import.meta.env.DEV

export const logger = {
  debug(scope: string, ...args: unknown[]) {
    if (isDev) console.debug(`[${scope}]`, ...args)
  },
  info(scope: string, ...args: unknown[]) {
    if (isDev) console.info(`[${scope}]`, ...args)
  },
  warn(scope: string, ...args: unknown[]) {
    console.warn(`[${scope}]`, ...args)
  },
  error(scope: string, ...args: unknown[]) {
    console.error(`[${scope}]`, ...args)
  },
}
