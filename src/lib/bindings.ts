import type { D1Database } from '@cloudflare/workers-types'
import type { R2StorageOptions } from '@payloadcms/storage-r2'

type Bindings = { D1: D1Database; MEDIA: R2StorageOptions['bucket'] }

/** The Worker's database and media bucket. Inside Next they come from OpenNext;
 *  the Payload CLI and the seed run in plain Node, so they ask wrangler for the
 *  local copies, or for the live ones when CLOUDFLARE_REMOTE=1. */
export async function getBindings(): Promise<Bindings> {
  if (process.env.NEXT_RUNTIME) {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare')
    return (await getCloudflareContext({ async: true })).env as unknown as Bindings
  }
  // A variable, so the bundler leaves wrangler out of the Worker.
  const wrangler = 'wrangler'
  const { getPlatformProxy } = await import(/* webpackIgnore: true */ wrangler)
  const remote = process.env.CLOUDFLARE_REMOTE === '1'
  return (await getPlatformProxy(remote ? { configPath: 'wrangler.remote.jsonc' } : {})).env as Bindings
}
