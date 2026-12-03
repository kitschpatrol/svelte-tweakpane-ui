import { vitePreprocess } from '@astrojs/svelte'
import { fileURLToPath } from 'node:url'

export default {
	// The workspace type check can preprocess docs styles from the repository root.
	preprocess: vitePreprocess({ style: { root: fileURLToPath(new URL('.', import.meta.url)) } }),
}
