import type { AstroIntegration } from 'astro'
import { readFile, writeFile } from 'node:fs/promises'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

// Via https://developers.cloudflare.com/workers/static-assets/headers/
const HEADERS_FILE_NAME = '_headers'

// One year. The file names carry a content hash, so a cached copy never goes stale.
const HASHED_ASSET_CACHE_CONTROL = 'public, max-age=31536000, immutable'

/**
 * Reads the directory Cloudflare serves static assets from out of the Wrangler
 * configuration, since that is the only place Cloudflare looks for a headers
 * file.
 */
async function getCloudflareAssetsDirectory(root: string): Promise<string> {
	const wranglerConfigPath = join(root, 'wrangler.json')
	const wranglerConfig = JSON.parse(await readFile(wranglerConfigPath, 'utf8')) as
		undefined | { assets?: { directory?: unknown } }
	const directory = wranglerConfig?.assets?.directory

	if (typeof directory !== 'string') {
		throw new TypeError(
			`Expected an "assets.directory" string in ${wranglerConfigPath}, which is where Cloudflare reads the ${HEADERS_FILE_NAME} file from`,
		)
	}

	return resolve(root, directory)
}

/**
 * Astro integration that writes a Cloudflare `_headers` file telling browsers
 * to cache the build's content-hashed assets without revalidating them.
 *
 * Cloudflare otherwise serves every static asset with `max-age=0,
 * must-revalidate`, which costs a round trip per file on every page load.
 */
export default function saveCloudflareHeaders(): AstroIntegration {
	let root: string | undefined
	let hashedAssetsDirectoryName: string | undefined

	return {
		hooks: {
			async 'astro:build:done'({ dir, logger }) {
				if (root === undefined || hashedAssetsDirectoryName === undefined) {
					throw new Error('Resolved Astro config not available — astro:config:done did not run')
				}

				// The rule's path is the hashed assets' location relative to the directory Cloudflare
				// serves, which is wherever the site's base path put them in the build output
				const cloudflareAssetsDirectory = await getCloudflareAssetsDirectory(root)
				const hashedAssetsDirectory = join(fileURLToPath(dir), hashedAssetsDirectoryName)
				const hashedAssetsPath = relative(cloudflareAssetsDirectory, hashedAssetsDirectory)

				if (hashedAssetsPath.startsWith('..') || isAbsolute(hashedAssetsPath)) {
					throw new Error(
						`Hashed assets in ${hashedAssetsDirectory} are outside of the directory Cloudflare serves, ${cloudflareAssetsDirectory}. Check "outDir" in the Astro config against "assets.directory" in wrangler.json.`,
					)
				}

				const headersPath = join(cloudflareAssetsDirectory, HEADERS_FILE_NAME)
				const rule = `/${hashedAssetsPath.split(sep).join('/')}/*`
				await writeFile(headersPath, `${rule}\n  Cache-Control: ${HASHED_ASSET_CACHE_CONTROL}\n`)
				logger.info(`Wrote ${headersPath} with a rule for ${rule}`)
			},
			'astro:config:done'({ config }) {
				root = fileURLToPath(config.root)
				hashedAssetsDirectoryName = config.build.assets
			},
		},
		name: 'save-cloudflare-headers',
	}
}
