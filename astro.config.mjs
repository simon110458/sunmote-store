import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'zh', 'ar', 'fr', 'es'],
    routing: {
      // 所有语言（包括默认的英文）都带语言前缀：/en/ /zh/ /ar/ /fr/ /es/
      prefixDefaultLocale: true,
      // 根路径 / 的跳转由 src/pages/index.astro 负责（纯静态跳转，静态托管通用）
      redirectToDefaultLocale: false
    }
  }
});
