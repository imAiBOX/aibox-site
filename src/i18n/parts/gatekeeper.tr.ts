// 内容页片段：gatekeeper · Türkçe（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'gatekeeper'> = {
  gatekeeper: {
    title: 'macOS uygulamayı doğrulayamadığını söylüyor',
    lede:
      'Mac’te AiBOX’u ilk açtığınızda macOS onu durdurur. Bu bir virüs uyarısı değildir. Dört adımda girersiniz.',
    intro: 'Ne zaman çıkar?',
    introBody:
      'Yalnızca indirdiğiniz uygulamayı ilk kez açtığınızda. macOS bu geliştiriciyi daha önce görmediği için bir kez daha kontrol etmenizi ister.',
    stepsH: 'Dört adım',
    steps: [
      {
        t: 'Uygulamaya Applications içinde sağ tıklayın',
        d:
          'Finder → Applications açın, AiBOX’u bulun, Control tuşuna basılı tutarak tıklayın (ya da iki parmakla tıklayın) ve «Aç»ı seçin. Düz çift tıklama açılmaz.',
      },
      {
        t: 'Pencerede «Aç»a tıklayın',
        d:
          'Mesaj, macOS’un geliştiriciyi doğrulayamadığını söyler. «Aç» düğmesi oradadır — yalnızca sağ tıkladığınızda görünür.',
      },
      {
        t: 'Yine engellendi mi? Bir kez izin verin',
        d:
          'Sistem Ayarları → «Gizlilik ve Güvenlik» → en alta kaydırın → «Yine de Aç», sonra aynı pencereyi bir kez daha onaylayın.',
      },
      { t: 'Girdiniz', d: 'AiBOX açılır. macOS bu uygulama için bir daha sormaz.' },
    ],
    shaH: 'Dosyanın gerçek olduğunu nasıl anlarım',
    shaBody:
      'Yayınlanan her dosyanın bir SHA-256 sağlama değeri vardır; indirme sayfasında ve GitHub Releases sayfasında yazar. İndirdiğiniz dosyayla karşılaştırın — farklıysa çalıştırmayın.',
    shaCta: 'İndirme sayfasını aç',
    noteH: 'Bu neden oluyor?',
    noteBody:
      'macOS sürümü ad-hoc imzalı — çalışmaya yeter, ama Apple Developer ID ile değil. Apple’da noterleme yılda 99 dolar ve bunu (henüz) ödemedik, bu yüzden macOS kimin yaptığını denetleyemiyor. İleride noterleme yapabiliriz; o zaman bu pencere tümüyle kaybolur. O zamana kadar yukarıdaki sağlama değeri sizin kanıtınız.',
    safetyH: 'Tek bir kural, her zaman',
    safetyBody:
      'API anahtarınızı asla kimseye göndermeyin. AiBOX anahtarı yalnızca kendi bilgisayarınızdaki uygulama ayar dosyasına yazmak için ister.',
    back: 'Ana sayfaya dön',
  },
};
export default part;
