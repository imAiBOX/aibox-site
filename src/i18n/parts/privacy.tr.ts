// 内容页片段：privacy · Türkçe（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Gizlilik',
    lede: 'Hesap yok, izleme çerezi yok, sizinle ilgili profil yok — API anahtarlarınız da bilgisayarınızdan hiç çıkmaz.',
    blocks: [
      {
        h: 'Bu web sitesi',
        p: 'Sayfaları Cloudflare sunuyor. İzleme çerezi veya kalıcı ziyaretçi kimliği koymuyoruz. İndirme düğmeleri doğrudan GitHub’a gider; dosyaları GitHub kendi gizlilik politikasına göre sunar. İndirme sayfasındaki isteğe bağlı "burada barındırılan" kopyayı Cloudflare Pages doğrudan aibox.im’den sunar — iki yolun hiçbiri sizi kaydedebilecek bir yönlendirmeden geçmez. Cloudflare, işletim ve güvenlik için standart istek kayıtlarını işleyebilir.',
      },
      {
        h: 'API anahtarınız',
        a: '',
        p: 'Anahtarınız yalnızca kendi bilgisayarınızdaki hedef uygulamanın yapılandırma dosyasına yazılır. Bize hiç ulaşmaz — onu alabilecek bir hizmetimiz yok ve istemeyiz de.',
      },
      {
        h: 'İndirme sayfası',
        p: 'İndirme sayfasında görünen sürüm ve sağlama değeri, küçük bir proxy sunucumuz aracılığıyla GitHub’ın genel API’sinden alınır; bu sunucu onları birkaç dakika önbelleğe alır ve kimin sorduğunu kaydetmez. GitHub bunu sıradan bir genel API isteği olarak görür; biz de hiçbir şekilde ziyaretçi kaydı tutmayız.',
      },
      {
        h: 'Kayıtlar ve tanılama',
        p: 'Uygulama kayıtları makinenizde kalır. AiBOX bir hata gösterdiğinde “tek tıkla sorun bildir” düğmesi, göndermeye kendiniz karar verdiğiniz raporu gönderir; tanılamayı kendiniz dışa aktarmak da aynı şekilde işler — bir şey yazılmadan ya da gönderilmeden önce hassas bilgiler ayıklanır. Hiçbir şey kendiliğinden dışarı çıkmaz.',
      },
      {
        h: 'Dürüst sınırlar',
        p: 'Cloudflare kendi işletimi ve güvenliği için standart sunucu kayıtları (IP adresi, istenen sayfa) tutar. Bunları profil çıkarmak için kullanmıyor, reklamcılarla paylaşmıyoruz. Bu değişirse önce bu sayfa yazar.',
      },
    ],
    contactH: 'Bu sayfa hakkında sorular',
    contact: 'hi@aibox.im adresine yazın — sade bir dille yanıtlıyoruz.',
  },
};

export default part;
