// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-19',
  devtools: { enabled: true },

  modules: ['@pinia/nuxt'],

  // Atomic Design: bileşenler katman öneki olmadan auto-import edilir (ör. <AppButton>, <SearchBar>)
  components: [
    { path: '~/components/atoms', pathPrefix: false },
    { path: '~/components/molecules', pathPrefix: false },
    { path: '~/components/organisms', pathPrefix: false },
  ],

  css: [
    '@fontsource/poppins/400.css',
    '@fontsource/poppins/500.css',
    '@fontsource/poppins/600.css',
    '@fontsource/poppins/700.css',
    '~/assets/css/main.scss',
  ],

  // SCSS mixin'leri (tablet/desktop) her bileşende kullanılabilsin
  vite: {
    // Dinamik import edildikleri için baştan hazırlanır; yoksa ilk girişte geliştirme sayfası yenilenir
    optimizeDeps: { include: ['firebase/app', 'firebase/auth', 'firebase/firestore'] },
    css: {
      preprocessorOptions: {
        scss: { additionalData: '@use "~/assets/css/mixins" as *;\n' },
      },
    },
  },

  nitro: {
    prerender: {
      // `nuxt generate` bağlantıları gezerken ?harf=, ?page=, ?sort= adreslerini atlar: statik çıktıda sorgunun
      // ayrı dosyası olmaz, aynı dosyaya eşzamanlı yazma da Windows'ta EPERM hatası verir. Bu adresler tarayıcıda çalışır.
      ignore: [(route: string) => route.includes('?')],
    },
  },

  typescript: {
    strict: true,
    typeCheck: false, // `npm run typecheck` ile ayrıca kontrol edilir
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE ?? 'http://localhost:3001/api',
      // Open Graph görseli ve JSON-LD'deki mutlak adresler için
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
      firebase: {
        apiKey: '',
        authDomain: '',
        projectId: '',
        storageBucket: '',
        messagingSenderId: '',
        appId: '',
        // Yalnızca geliştirmede: yerel emülatör adresi (npm run dev:emulator)
        emulatorHost: '',
      },
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'tr' },
      title: 'BKM Kitap Klon',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'BKM Kitap ön yüz klonu: eğitim amaçlı proje' },
      ],
    },
  },

  // Sayfa bazlı render modları (SSR / SSG / CSR). Ayrıntılı gerekçe: README.md
  routeRules: {
    // Canlıda site ve API tek adreste: /api istekleri aynı makinedeki Express'e aktarılır (scripts/canli.mjs)
    '/api/**': { proxy: `http://127.0.0.1:${process.env.API_PORT ?? 3001}/api/**` },

    // SSR (varsayılan): ana sayfa, kategori, arama, ürün, yayınevi, yazar, kampanya

    // SSG: build sırasında statik HTML üretilir
    '/hakkimizda': { prerender: true },
    '/yardim': { prerender: true },
    '/iletisim': { prerender: true },
    '/gizlilik-politikasi': { prerender: true },
    '/iade-degisim': { prerender: true },
    '/kullanim-kosullari': { prerender: true },
    '/magazalarimiz': { prerender: true },

    // CSR: kullanıcıya özel, SEO gerektirmeyen sayfalar
    '/sepet': { ssr: false },
    '/odeme/**': { ssr: false },
    '/siparis-onay/**': { ssr: false },
    '/hesabim/**': { ssr: false },
    '/giris': { ssr: false },
    '/uye-ol': { ssr: false },
    '/sifremi-unuttum': { ssr: false },
  },
})
