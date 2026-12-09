// 内容页片段：about · Türkçe（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'about'> = {
  about: {
    title: 'AiBOX hakkında',
    lede: 'AiBOX (Çince adı: 智能盒子), bilgisayardaki AI araçlarını yalnızca çalışsın isteyenler için kurar.',
    blocks: [
      {
        h: 'Nedir',
        p: 'Windows ve macOS için küçük, taşınabilir bir program. Katalogdan bir app seçersiniz, AiBOX bilgisayarınızı denetler, eksikleri sırayla kurar, API anahtarınızı yazar ve sonra app’in gerçekten yanıt verdiğini doğrular. Yolun üstünde bir engel varsa onu kaldırır — sade bir dille, adım adım.',
      },
      {
        h: 'Ne değildir',
        p: 'AiBOX bir mağaza, bir bulut hizmeti ya da sohbet edeceğiniz bir asistan değildir. Bir alet çantasıdır: araçlarınızı kurup çalıştırır, sonra çekilir.',
      },
      {
        h: 'Bağımsız',
        p: 'AiBOX bağımsız bir topluluk projesidir ve katalogdaki resmî app’lerle bağlantısı yoktur. Onların adları ve markaları kendi sahiplerine aittir. Biz yalnızca kurarız.',
      },
      {
        h: 'Açık kaynak',
        p: 'Kurucu, bu site ve katalog verileri imAiBOX kuruluşunun herkese açık GitHub depolarındadır. Kodu okuyun, checksum’ları doğrulayın, pull request gönderin.',
      },
    ],
    contactH: 'İletişim',
    contact: 'Sorular, iş birlikleri veya basın: hi@aibox.im. Hata bildirmenin en hızlı yolu GitHub Issue’larıdır.',
    github: 'GitHub kuruluşu',
  },
};

export default part;
