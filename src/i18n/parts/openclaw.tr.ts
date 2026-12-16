// 内容页片段：openclaw · Türkçe（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'openclaw'> = {
  openclaw: {
    hero: {
      eyebrow: 'Uygulama rehberi',
      lede: 'OpenClaw büyük modelleri sohbetlerinize bağlar: Telegram, WhatsApp ve daha fazlası. AiBOX hem kurar hem anahtarınızı doldurur.',
      cta: 'AiBOX indir',
      jumpReq: 'Sistem gereksinimleri',
      jumpConfig: 'Anahtar kurulumu',
      back: 'Uygulama kataloğuna dön',
      alt: 'OpenClaw ıstakoz simgesi',
    },
    requirements: {
      heading: 'Sistem gereksinimleri',
      nodeH: 'Node.js (OpenClaw’un üzerinde çalıştığı motor)',
      rec: 'Önerilir',
      ok: 'Destekleniyor',
      bad: 'OpenClaw bunu desteklemiyor',
      nodeNote: 'Node sürümünüz çok mu eski? AiBOX yanına desteklenen yeni bir sürüm kurar ve var olan Node’unuza dokunmaz.',
      osH: 'Sistemler',
      placeholder: 'yakında · uygulama kataloğuna ulaşılamıyor',
    },
    install: {
      heading: 'Üç adımda kurun',
      steps: [
        {
          t: 'AiBOX’u kurun',
          d: 'Windows ve macOS için tek bir taşınabilir dosya. Çift tıklayın, çalışsın — kurulum programı yok, yönetici hakları yok.',
          cta: 'İndirmeye git',
        },
        { t: 'OpenClaw’u seçin', d: 'AiBOX bilgisayarınızda ne olduğuna bakar, sonra eksik olanı sırayla kendisi kurar.', cta: '' },
        { t: 'Sihirbazı izleyin', d: 'API anahtarınızı doldurur, ayar dosyasını yazar ve gerçek bir test mesajı gönderir. Siz sadece tıklarsınız.', cta: '' },
      ],
      done: 'Kuruldu demek, çalışıyor demektir.',
    },
    config: {
      heading: 'API anahtarı kurulumu — {count} yol',
      lede: 'API anahtarı (isteğin gerçekten sizden geldiğini gösteren uzun bir parola) OpenClaw’un bir model sağlayıcısıyla konuşmasını sağlar. Size uyan yolu seçin.',
      autoNote: 'AiBOX üzerinden kurarsanız bu adım kendiliğinden tamamlanır. Bu sayfa elle yapmayı tercih edenler için.',
      safetyH: 'Anahtarınız için üç kural',
      safety: [
        'Kimseye göndermeyin — hiçbir destek ekibi anahtarınıza ihtiyaç duymaz.',
        'Ekran görüntülerinde ve sohbetlerde üstünü kapatın.',
        'Sızarsa sağlayıcının panelinden iptal edin ve yenisini oluşturun.',
      ],
      writeH: 'Anahtar nereye yazılır',
      writeNote: 'OpenClaw’un kendi ayar dosyasına, kendi kullanıcı klasörünüzün içine. AiBOX yazmadan önce yedek alır ve diğer ayarlarınızı olduğu gibi bırakır.',
      getKeyH: 'Anahtar nasıl alınır',
      sharedWith: 'Aynı anahtar buradaki {count} uygulamada daha çalışır.',
      paths: [
        {
          id: 'openrouter',
          name: 'OpenRouter',
          tag: 'Önerilir',
          rebate: 'Ortaklık açıklaması: bağlantımız üzerinden kayıt olursanız komisyon kazanabiliriz — ödediğiniz tutar hiçbir zaman değişmez.',
          why: 'Tüm modeller için tek anahtar, üstelik yuan kartları da kabul ediyor. Yeni başlayanlar için varsayılan seçim.',
          steps: ['openrouter.ai/keys adresini açıp giriş yapın.', 'Küçük bir bakiye yükleyin — yuan kartları kabul ediliyor.', '“Create Key” düğmesine basıp ekrandaki metni kopyalayın.'],
          keyHint: 'sk-or-v1-… ile başlar',
          note: '',
        },
        {
          id: 'anthropic',
          name: 'Anthropic (Claude)',
          tag: '',
          rebate: '',
          why: 'Claude’un resmi API’si — yapımcısından doğrudan yol.',
          steps: ['console.anthropic.com adresini açıp kayıt olun veya giriş yapın.', 'Ayarlar → Billing bölümünde kredi ekleyin.', 'Ayarlar → Keys bölümünü açıp “Create Key” düğmesine basın.'],
          keyHint: 'sk-ant-… ile başlar',
          note: '',
        },
        {
          id: 'openai',
          name: 'OpenAI',
          tag: '',
          rebate: '',
          why: 'GPT modelleri için resmi OpenAI API’si.',
          steps: ['platform.openai.com adresini açıp kayıt olun veya giriş yapın.', 'Kredi ekleyin — ödeme kartı gerekiyor.', 'API keys bölümünü açıp “Create new secret key” düğmesine basın.'],
          keyHint: 'sk-… ile başlar',
          note: '',
        },
        {
          id: 'google',
          name: 'Google AI Studio',
          tag: '',
          rebate: '',
          why: 'Bir Google hesabı yetiyor, denemek için ücretsiz kota da var.',
          steps: ['aistudio.google.com adresini açıp Google hesabınızla giriş yapın.', '“Create API key” düğmesine basın.', 'Ekrandaki metni kopyalayın.'],
          keyHint: 'AIza… ile başlar',
          note: '',
        },
        {
          id: 'claude-oauth',
          name: 'Claude aboneliği',
          tag: '',
          rebate: '',
          why: 'Claude’a zaten ödeme yapıyor musunuz? Aboneliğinizi kullanın — kopyalanacak anahtar yok, sadece giriş yaparsınız.',
          steps: ['Sihirbazda Claude ile giriş seçeneğini seçin.', 'Claude hesabınızla giriş yapıp erişime izin verin.', 'Bitti — abonelik kotanız kullanılır, ekstra bir şey almanız gerekmez.'],
          keyHint: 'Anahtar yok — giriş yapıyorsunuz',
          note: '',
        },
        {
          id: 'ollama',
          name: 'Yerel Ollama',
          tag: '',
          rebate: '',
          why: 'Tamamen çevrimdışı ve ücretsiz olarak kendi bilgisayarınızda çalışır. 8GB veya daha fazla bellek gerekir ve model indirmesi biraz sürer.',
          steps: ['ollama.com/download adresinden Ollama’yı kurun.', 'Küçük bir model indirin (sihirbaz bir tane önerir).', 'OpenClaw’u yerel adrese yönlendirin: http://127.0.0.1:11434.'],
          keyHint: 'Anahtar gerekmez',
          note: 'AiBOX bu yolu henüz desteklemiyor — şimdilik elle kurun.',
        },
      ],
      tokensHubsPath: {
        tag: 'Önerilir',
        why: 'Claude, GPT, Gemini ve daha fazlası dahil 49 model için tek anahtar. OpenAI ve Anthropic biçimleriyle uyumlu bir aktarma hizmeti; krediyle çalışır, USDT, WeChat veya Alipay ile yükleme yapılır.',
        steps: [
          'tokenshubs.com/login adresinde kayıt olun veya giriş yapın.',
          'Recharge sayfasından bakiye yükleyin — USDT (TRC20), WeChat ve Alipay kabul edilir.',
          'API keys sayfasını açın, “New key” düğmesine basın ve sk-TH- ile başlayan metni kopyalayın.',
        ],
        keyHint: 'sk-TH-… ile başlar',
      },
    },
    faq: {
      heading: 'SSS',
      items: [
        {
          q: 'Komut yazmam gerekiyor mu?',
          a: 'Hayır. AiBOX baştan sona düğme ve tıklamalardan oluşur: OpenClaw’u seçin, yönergeleri izleyin, istendiğinde anahtarınızı yapıştırın. Terminal açmanız hiç gerekmez.',
        },
        {
          q: 'OpenClaw ücretsiz mi?',
          a: 'OpenClaw’un kendisi ücretsiz ve açık kaynak — kendiniz de kurabilirsiniz. AiBOX üzerinden kurmak ise bir AiBOX etkinleştirme kodu gerektirir, çünkü kodu kurulum aracını açan şeydir.',
        },
        {
          q: 'API anahtarım nerede saklanıyor?',
          a: 'Kendi bilgisayarınızda, OpenClaw’un kendi ayar dosyasında (~/.config/openclaw/openclaw.json5). Bizden hiç geçmiyor — onu görebilecek bir sunucumuz yok.',
        },
        {
          q: 'Node.js sürümüm eski — AiBOX sistemimi değiştirir mi?',
          a: 'AiBOX desteklenen yeni bir Node sürümünü sizinkinin yanına kurar. Zaten sahip olduğunuz Node olduğu gibi kalır.',
        },
        {
          q: 'macOS’ta çalışıyor mu?',
          a: 'OpenClaw da AiBOX da Windows ve macOS’ta çalışır. İndirme sayfasından sisteminizi seçin — macOS dosyası için macOS 12 veya daha yenisi gerekir.',
          link: { href: '/download/', label: 'İndirme sayfasına git' },
        },
        {
          q: 'Windows “bilinmeyen yayıncı” diyor — kötü bir şey mi?',
          a: 'İmzasız uygulamalar için SmartScreen işini yapıyor: Windows bu dosyayı daha önce hiç görmemiş. Dört tıklamayla devam edersiniz.',
          link: { href: '/guides/smartscreen/', label: 'SmartScreen rehberini aç' },
        },
      ],
    },
    changelog: {
      heading: 'Sürümler ve güncellemeler',
      versionH: 'Geçerli sürüm',
      updatedH: 'Uygulama kataloğu verisi güncellendi',
      upstreamH: 'Kaynak projeler',
      dailyNote: 'Sürüm ve sağlama toplamları her 6 saatte bir otomatik olarak yeniden doğrulanır — kaynak proje yeni bir şey yayınladığında bu sayfa da onunla güncellenir.',
      releases: 'Kaynak proje sürümleri',
      unknown: 'kullanılamıyor',
    },
    feedback: {
      heading: 'Bir sorun mu var?',
      body: 'Bozuk bir adım, bir hata mesajı, bir yazım hatası — geri bildirim sayfasına gidin ya da e-posta yazın, bir insan okuyor.',
      cta: 'Geri bildirim sayfasını açın',
    },
  },
};
export default part;
