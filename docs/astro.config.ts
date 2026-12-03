/* eslint-disable ts/naming-convention */
// @case-police-ignore blueSky

import starlight from '@astrojs/starlight'
import svelte from '@astrojs/svelte'
import { defineConfig } from 'astro/config'
import checkCloudflareCompatibility from './integrations/check-cloudflare-compatibility'
import saveCloudflareHeaders from './integrations/save-cloudflare-headers'
import saveVersionJson from './integrations/save-version-json'
import { componentMenu } from './src/utils/config-helpers'

// Building link items outside the sidebar's contextual type avoids a `ts/no-deprecated` false
// positive: Starlight's sidebar item union includes a string shorthand, so `link` keys resolve to
// the deprecated `String.prototype.link`
function sidebarLink(label: string, link: string) {
	return { label, link }
}

// https://astro.build/config
export default defineConfig({
	base: '/svelte-tweakpane-ui',
	compressHTML: true,
	// Messes up pagefind index if we want to strip the .html
	// build: {
	// 	format: 'file'
	// },
	integrations: [
		// https://starlight.astro.build/reference/configuration/
		starlight({
			components: {
				EditLink: './src/components/overrides/EditLink.astro',
				Head: './src/components/overrides/Head.astro',
				MarkdownContent: './src/components/overrides/MarkdownContent.astro',
				PageTitle: './src/components/overrides/PageTitle.astro',
				TableOfContents: './src/components/overrides/TableOfContents.astro',
				ThemeSelect: './src/components/overrides/ThemeSelect.astro',
			},
			customCss: ['./src/style.css'],
			description: 'A Svelte Tweakpane UI component library.',
			editLink: {
				baseUrl: 'https://github.com/kitschpatrol/svelte-tweakpane-ui/edit/main/docs/',
			},
			expressiveCode: {
				styleOverrides: {
					codeLineHeight: '1.65',
					frames: {
						tooltipSuccessBackground: 'var(--sl-color-gray-3)',
					},
				},
				// Themes: ['github-dark', 'github-light']
			},
			lastUpdated: true,
			// Logo: {
			// 	dark: './src/assets/svelte-tweakpane-ui-logo-dark.svg',
			// 	light: './src/assets/svelte-tweakpane-ui-logo-light.svg'
			// },
			sidebar: [
				sidebarLink('Overview', '/docs'),
				sidebarLink('Getting Started', '/docs/getting-started'),
				sidebarLink('Features', '/docs/features'),
				sidebarLink('Plugins', '/docs/plugins'),
				sidebarLink('Themes', '/docs/themes'),
				sidebarLink('Utilities', '/docs/utilities'),
				// eslint-disable-next-line ts/no-unsafe-assignment
				...componentMenu(),
				sidebarLink('Changelog', '/docs/changelog'),
				sidebarLink('Acknowledgments', '/docs/acknowledgments'),
			],
			social: [
				{
					href: 'https://github.com/kitschpatrol/svelte-tweakpane-ui',
					icon: 'github',
					label: 'GitHub',
				},
				{ href: 'https://x.com/kitschpatrol', icon: 'x.com', label: 'X' },
			],
			title: 'Svelte Tweakpane UI',
		}),
		svelte({}),
		saveVersionJson(),
		saveCloudflareHeaders(),
		checkCloudflareCompatibility(),
	],
	outDir: './dist/svelte-tweakpane-ui',
	// Starlight 0.43 stopped forcing the `where` strategy; keep it to preserve existing style specificity
	scopedStyleStrategy: 'where',
	server: {
		open: true,
	},
	site: 'https://kitschpatrol.com/',
	trailingSlash: 'never',
	vite: {
		ssr: {
			// https://github.com/withastro/astro/issues/8660
			noExternal: ['nanoid'],
		},
	},
})
