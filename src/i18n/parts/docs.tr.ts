// 内容页片段：docs · Türkçe
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'docs'> = {
  docs: {
    title: 'AiBOX nasıl kullanılır',
    description:
      'Bir kez etkinleştirin, bir uygulama seçin, indirip doğrulamasını AiBOX’a bırakın ve kullanmaya başlayın. Her uygulama için kılavuzlar burada.',
    stepsTitle: 'Dört adım',
    step1: 'AiBOX’ı açın ve etkinleştirme kodunuzu yapıştırın. Bir kod bir makineyi açar — kodu geri bildirim sayfasından isteyebilirsiniz.',
    step2: 'Katalogdan istediğiniz uygulamayı seçin.',
    step3:
      'Kurulumu başlat’a tıklayın. AiBOX dosyayı indirir, tam olması gereken dosya olduğunu doğrular ve eksik olanları doğru sırayla kurar.',
    step4:
      'Kurulan uygulamayı açın ve onun kendi kurulum kılavuzunu izleyin — anahtar zaten olması gereken yere yazıldı.',
    appsTitle: 'App kılavuzları',
    appsDesc: 'Her app’in adım adım anlatım içeren kendi sayfası var.',
    guidesTitle: 'SSS',
    guideGatekeeper: 'macOS “açılamıyor” diyor — ne yapmalı',
    guideSmartscreen: 'Windows “bilinmeyen yayımcı” diyor — ne yapmalı',
    guideNetwork: 'İndirmeler yavaş ya da başarısız — bağlantınızı kontrol edin',
    downloadCta: 'AiBOX indir',
    catalogCta: 'Tüm app’leri gör',
    feedbackCta: 'Sorun bildir',
  },
};

export default part;
