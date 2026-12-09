// 内容页片段：smartscreen · Türkçe（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'smartscreen'> = {
  smartscreen: {
    title: 'Windows SmartScreen uyarısı — ne yapmalı',
    lede:
      'İndirilen her dosya ilk çalıştırıldığında bu uyarı çıkar. AiBOX hakkında virüs uyarısı değildir. Dört tıklamayla girersiniz.',
    intro: 'Ne zaman çıkar?',
    introBody:
      'Yalnızca internetten indirdiğiniz bir dosyayı ilk kez çalıştırdığınızda. Windows bu dosyayı daha önce görmediği için bir kez daha kontrol etmenizi ister.',
    stepsH: 'Dört adım',
    steps: [
      {
        t: '«Daha fazla bilgi»ye tıklayın',
        d:
          'Mavi «Windows bilgisayarınızı korudu» ekranı düğmeleri gizler. «Daha fazla bilgi» onları gösterir.',
      },
      {
        t: '«Yine de çalıştır»a tıklayın',
        d: 'Pencerenin altında, «Çalıştırma»nın yanında durur. Bize «Yine de çalıştır» gerekiyor.',
      },
      { t: 'Sorulursa onaylayın', d: 'Kullanıcı Hesabı Denetimi penceresi açılabilir. «Evet»i seçin.' },
      { t: 'Girdiniz', d: 'AiBOX açılır. Bu dosya için o pencere bir daha çıkmaz.' },
    ],
    shaH: 'Dosyanın gerçek olduğunu nasıl anlarım',
    shaBody:
      'Yayınlanan her dosyanın bir SHA-256 sağlama değeri vardır; indirme sayfasında ve GitHub Releases sayfasında yazar. İndirdiğiniz dosyayla karşılaştırın — farklıysa dosyayı çalıştırmayın. AiBOX ayrıca her indirmeyi kurmadan önce kendi kendine doğrular.',
    shaCta: 'İndirme sayfasını aç',
    noteH: 'Bu uyarı neden çıkıyor?',
    noteBody:
      'AiBOX şimdilik imzasız taşınabilir bir uygulama — kod imzalama sertifikası para gerektiriyor ve o parayı aracın kendisine harcamayı tercih ediyoruz. Yeterince kişi kullanınca sertifika alacağız ve bu pencere kaybolacak. O zamana kadar yukarıdaki sağlama değeri sizin kanıtınız.',
    safetyH: 'Tek bir kural, her zaman',
    safetyBody:
      'API anahtarınızı asla kimseye göndermeyin. AiBOX anahtarı yalnızca kendi bilgisayarınızdaki uygulama ayar dosyasına yazmak için ister.',
    back: 'Ana sayfaya dön',
  },
};
export default part;
