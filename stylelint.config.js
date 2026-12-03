import { stylelintConfig } from '@kitschpatrol/stylelint-config'

export default stylelintConfig({
	// Stylelint 18 expands directories that match its file globs, so the `.ts` route files inside
	// `src/routes/[component].svelte/` would otherwise be parsed as CSS
	ignoreFiles: ['**/*.svelte/**'],
})
