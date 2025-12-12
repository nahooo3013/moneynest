
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	export interface AppTypes {
		RouteId(): "/" | "/kategori" | "/pengaturan" | "/tabungan" | "/transaksi";
		RouteParams(): {
			
		};
		LayoutParams(): {
			"/": Record<string, never>;
			"/kategori": Record<string, never>;
			"/pengaturan": Record<string, never>;
			"/tabungan": Record<string, never>;
			"/transaksi": Record<string, never>
		};
		Pathname(): "/" | "/kategori" | "/kategori/" | "/pengaturan" | "/pengaturan/" | "/tabungan" | "/tabungan/" | "/transaksi" | "/transaksi/";
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): string & {};
	}
}