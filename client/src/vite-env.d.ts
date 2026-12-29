/// <reference types="svelte" />
/// <reference types="vite/client" />

declare module '*.md' {
  import type { SvelteComponent } from 'svelte'
  export default class MarkdownComponent extends SvelteComponent {}
}

declare namespace svelteHTML {
  interface HTMLAttributes<T extends EventTarget = any> {
    theme?: string
  }
}
