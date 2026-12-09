// 内容页片段：netcheck · Türkçe（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'netcheck'> = {
  netcheck: {
    title: 'Ağ öz denetimi',
    lede: 'İndirme yavaş mı, yoksa kurulum ağ hatasıyla mı duruyor? İki dakikalık kontrol çoğu durumu çözer.',
    stepsH: 'Yukarıdan aşağı',
    steps: [
      {
        t: 'İnternet çalışıyor mu?',
        d:
          'Tarayıcıda herhangi bir siteyi açın. Hiçbir şey açılmıyorsa önce onu düzeltin — bu liste kopmuş bir bağlantıya yardım etmez.',
      },
      {
        t: 'GitHub’a ulaşabiliyor musunuz?',
        d:
          'Tarayıcıda github.com açın. AiBOX dosyalarını GitHub’dan indirir; bu sayfa açılmıyorsa cevap orada.',
      },
      {
        t: 'Başka bir ağ deneyin',
        d:
          'Bir dakika telefonunuzun hotspot’una geçin. Orada çalışıyorsa sorun normal ağınızda (veya proxy/VPN ayarlarında).',
      },
      {
        t: 'AiBOX kaynağı değiştirsin',
        d:
          'AiBOX birkaç indirme sunucusunu sırayla dener ve değiştirdiğinde size söyler. Bir kaynak başarısız olursa kendi kendine sonrakine geçer — bitirmesine izin verin.',
      },
      {
        t: 'Hâlâ takıldı mı? Tanılamayı dışa aktarın',
        d:
          'AiBOX, bilgisayarınızın ne yaşadığını gizli bilgiler temizlenmiş bir rapor olarak yazabilir. Bunu bir issue’ya ekleyin; tahmin yerine gerçek sayılara bakarız.',
      },
    ],
    faqLinkH: 'Başka sorular',
    faqLink: 'SSS’de anahtarlar, kaldırma ve SmartScreen anlatılıyor.',
    faqCta: 'SSS’yi aç',
    feedbackCta: 'Sorun bildir',
    back: 'Ana sayfaya dön',
  },
};
export default part;
