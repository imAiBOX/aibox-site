// 内容页片段：about · Türkçe
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'about'> = {
  about: {
    title: 'AiBOX hakkında',
    lede: 'AiBOX (Çince adı: 智能盒子), bilgisayardaki AI araçlarının yalnızca çalışmasını isteyenler için onları kurar — ve çalıştığını görmeden bitmiş saymaz.',
    blocks: [
      {
        h: 'Nedir',
        p: 'Windows ve macOS için küçük, taşınabilir bir program. Katalogdan bir uygulama seçersiniz, AiBOX bilgisayarınızı okur, eksikleri sırayla kurar, API anahtarınızı uygulamaya yazar ve sonra uygulamanın gerçekten yanıt verdiğini doğrular. Yolun üstünde bir engel varsa onu kaldırır — sade bir dille, adım adım.',
      },
      {
        h: 'Bugün neler yapabiliyor',
        p: 'Kataloğundan 40+ masaüstü AI uygulaması kurar; indirmeleri ve sağlama toplamları her sürümde doğrulanır. Makine başına tek etkinleştirme kodu: hesap yok, abonelik yok, yenilenecek bir şey yok. Duyurular ve destek notları için uygulama içinde bir mesaj merkezi. Telefon ile bilgisayar arasında kendi Wi-Fi ağınız üzerinden dosya aktarımı. Tek tıkla sorun bildirimi. Bir de kendi güncelleme kanalı: bir indirme kaynağı yavaş diye eski bir derlemede takılı kalmazsınız.',
      },
      {
        h: 'Ne değildir',
        p: 'AiBOX bir mağaza değil, bir bulut hizmeti değil, bir sohbet uygulaması da değildir. Bir alet çantasıdır: araçlarınızı kurup çalıştırır, sonra çekilir.',
      },
      {
        h: 'Bağımsız',
        p: 'AiBOX bağımsız bir topluluk projesidir ve katalogdaki resmî uygulamalarla bağlantısı yoktur. Onların adları ve markaları kendi sahiplerine aittir. Biz yalnızca kurarız.',
      },
      {
        h: 'Kaynak ve doğrulama',
        p: 'AiBOX kurucusunun kaynak kodu artık herkese açık değil. Herkese açık kalan şey, onu doğrulamak için gerekenler: uygulama kataloğu verisi ve site kaynak kodu (aibox-registry, aibox-site) ile her sürümün SHA-256 sağlama değeri — indirme sayfasında görünür ve uygulama kurmadan önce onu kendi kendine denetler.',
      },
    ],
    contactH: 'İletişim',
    contact: 'Sorular, iş birlikleri veya basın: hi@aibox.im. Hata bildirmenin en hızlı yolu uygulamadaki “tek tıkla sorun bildir” düğmesidir; e-posta da aynı posta kutusuna ulaşır.',
    github: 'GitHub kuruluşu',
  },
};

export default part;
