// 内容页片段：feedback · Türkçe（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'feedback'> = {
  feedback: {
    title: 'Geri bildirim',
    lede: 'Bir hata mı buldunuz, yoksa bir şey kurulamıyor mu? Aşağıdan en hızlı yolu seçin.',
    channels: [
      {
        h: 'Kurulum sorunları',
        p:
          'Kapanma, anlaşılmayan hata mesajları, bir türlü kurulmayan bir uygulama: hata ekranında “tek tıkla sorun bildir” düğmesini kullanın (neyin gönderileceğini önce görürsünüz, hassas bilgiler önceden ayıklanmıştır) ya da hi@aibox.im adresine e-posta yazıp ne yaparken ne gördüğünüzü anlatın.',
        cta: 'hi@aibox.im adresine e-posta yazın',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'Bu web sitesi',
        p: 'Bozuk bağlantılar, yanlış anlatımlar, yazım hataları: hangi sayfa olduğunu belirtip hi@aibox.im adresine e-posta yazın.',
        cta: 'hi@aibox.im adresine e-posta yazın',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'E-posta',
        p:
          'Bunların dışındaki her şey — sorular, iş birlikleri, basın — posta kutumuza gelir ve bir insan okur.',
        cta: 'hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
    ],
    diagH: 'İpucu: gönderme işini AiBOX’a bırakın',
    diag:
      'AiBOX bir hata gösterdiğinde, o ekranda artık “tek tıkla sorun bildir” düğmesi var. Makinenizden bir şey çıkmadan önce gönderilecek metnin tamamını görürsünüz, hassas bilgiler önceden ayıklanmıştır ve hiçbir şey kendiliğinden gönderilmez. Tanılama dosyasını kendiniz dışa aktarıp e-posta ile göndermek de hâlâ mümkün.',
  },
};
export default part;
