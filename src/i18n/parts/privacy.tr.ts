// 内容页片段：privacy · Türkçe（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Gizlilik',
    lede: 'Kısacası: görüntüleme, indirme ve kurulum için anonim sayaçlar, bir de kapatabileceğiniz anonim kullanım kaydı. Çerez yok, sizi tanıyan veri yok ve dosyalarınıza hiç dokunmuyoruz.',
    blocks: [
      {
        h: 'Bu web sitesi',
        p: 'Sayfaları Cloudflare sunar. İzleme çerezi ya da kalıcı ziyaretçi kimliği koymuyoruz. App sayfalarındaki görüntüleme ve indirme düğmesi tıklama sayaçları anonimdir (aşağıya bakın). İndirme düğmeleri GitHub’ı açar; dosyaları GitHub kendi gizlilik politikasına göre sunar. İndirme sayfasındaki isteğe bağlı “burada barındırılan” kopyayı Cloudflare Pages doğrudan aibox.im’den sunar; yani iki yol da sizi kaydedebilecek bir yönlendirmeden geçmez. Cloudflare, kendi işletimi ve güvenliği için standart istek kayıtlarını işleyebilir.',
      },
      {
        h: 'Anonim sayaçlar (görüntüleme, indirme, kurulum)',
        p: 'App sayfaları görüntüleme ve indirme sayılarını gösterir; AiBOX masaüstü app’i de kurulum başarılı olunca bir kurulum olayı bildirir. Sayım anonimdir: her olayda yalnızca app kimliği ve olay türü (“görüntüleme”, “indirme” ya da “kurulum”) saklanır — IP adresi yok, tarayıcı bilgisi yok, çerez yok, zaman yok, cihaz ya da kişi kimliği yok. Olaylar bellekte app başına tam sayı toplamlara eklenir ve en çok 100 olayda bir veya 5 dakikada bir kaydedilir (günlük yazma sınırı vardır); biz yalnızca toplamları tutarız, tek tek olayları asla, ve yalnızca sayaçlar gösterildiği sürece. Ana ekrandaki duyurular ve reklamlar da aynı şekilde sayılır: yalnızca bir içeriğin kaç kez gösterildiğini ve kaç kez tıklandığını saklarız — kimin gördüğünü asla.',
      },
      {
        h: 'Anonim kullanım kaydı',
        p: 'AiBOX masaüstü app’i kısa bir anonim kullanım kaydı gönderir. Topladıklarımız: app sürümü, işletim sistemi ve sürümü, işlemci türü, cihaz modeli, işlemci ve ekran kartı adı, ekran kartı sürücü sürümü, işlemci çekirdek sayısı, bellek ve disk boyutu, boş disk alanı, ekran çözünürlüğü, arayüz dili, AiBOX ile kurduğunuz app’ler, olay türü (kurulum, başlatma, günlük sinyal, kaldırma) ve bilgisayarınızda üretilen rastgele bir kurulum kimliği. Asla toplamadıklarımız: seri numaraları, bilgisayar veya ana makine adı, kullanıcı ya da hesap adı, dosya adları veya içerikleri, ekran görüntüleri, tuş vuruşları, tarayıcı parmak izleri ve IP adresleri — bir IP adresi hiçbir zaman kaydedilmez. Bölgeyle ilgili tek bir bilgi tutuyoruz: cihazınızın bulunduğu ülke, yani Cloudflare’ın istek sırasında bize verdiği iki harfli ülke kodu — yalnızca bu kod ve bir sayım; IP adresi yok, şehir ya da sokak düzeyinde konum yok. Kayıtlar yalnızca o rastgele kimliğe bağlanır; onu Ayarlar’dan yenileyebilirsiniz. Yenilediğiniz anda daha önce bildirilen her şeyle bağ kopar.',
      },
      {
        h: 'Kaydı kapatma',
        p: 'Ayarlar → Gizlilik → Anonim kullanım istatistikleri. Kapatınca gönderim hemen durur — app aynı şekilde çalışmaya devam eder ve sonra gönderilmek üzere hiçbir şey biriktirilmez. Zaten ulaşmış toplamlar yalnızca sayıdır, bir kişiye bağlanamaz, bu yüzden toplu veride kalır.',
      },
      {
        h: 'API anahtarınız',
        a: '',
        p: 'Anahtarınız yalnızca kendi bilgisayarınızdaki hedef app’in ayar dosyasına yazılır. Bize hiç ulaşmaz — onu alabilecek bir hizmet çalıştırmıyoruz ve istemiyoruz da.',
      },
      {
        h: 'İndirme sayfası',
        p: 'İndirme sayfasında görünen sürüm ve checksum, GitHub’ın herkese açık API’sinden anonim olarak alınır ve 5 dakika yerel olarak önbelleğe alınır. GitHub sıradan bir herkese açık API isteği görür; biz hiçbir şey görmeyiz.',
      },
      {
        h: 'Kayıtlar ve tanılama',
        p: 'Uygulama kayıtları bilgisayarınızda kalır. Tanılama bilgilerini dışa aktardığınızda o dosyayı gönderip göndermemeye siz karar verirsiniz; gizli bilgiler dosya yazılmadan önce silinir.',
      },
      {
        h: 'Dürüst sınırlar',
        p: 'Cloudflare kendi işletimi ve güvenliği için standart sunucu kayıtları (IP adresi, istenen sayfa) tutar. Bunları profil oluşturmak için kullanmıyor, reklamcılarla paylaşmıyoruz. Bu değişirse önce bu sayfa söyler.',
      },
    ],
    contactH: 'Bu sayfayla ilgili sorular',
    contact: 'hi@aibox.im adresine yazın — sade bir dille yanıtlıyoruz.',
  },
};

export default part;
