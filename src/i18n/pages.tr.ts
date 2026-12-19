// 内容页译文（download / faq / apps / landing / chrome）——Türkçe
//
// 结构 = src/i18n/pages.ts 的 en 基线；只放**整组翻完**的分组，缺的分组整组回落英文
// （同一页里一半译文一半英文比整页英文更难看）。
// 加一组：把 en 里那一组整块抄下来逐条翻译，键名/插值占位符/数组长度都不许动。
import type { PagesPartial } from './pages.ts';
import part0 from './parts/about.tr.ts';
import part1 from './parts/privacy.tr.ts';
import part2 from './parts/docs.tr.ts';
import part3 from './parts/feedback.tr.ts';
import part4 from './parts/smartscreen.tr.ts';
import part5 from './parts/gatekeeper.tr.ts';
import part6 from './parts/netcheck.tr.ts';
import part7 from './parts/openclaw.tr.ts';
import part9 from './parts/giveaway.tr.ts';
import part8 from './parts/collections.tr.ts';

const dict: PagesPartial = {
  download: {
    title: 'AiBOX’u indirin',
    lede: 'Tek dosya. Çift tıklayın, çalışsın — kurulum yok, yönetici hakkı yok, sisteminizde hiçbir değişiklik yok. İlk çalıştırmada tek bir etkinleştirme kodu istenir: bir kod bir makineyi açar; kodu geri bildirim sayfasından isteyebilirsiniz.',
    win: {
      label: 'Windows',
      note: 'Windows 10/11 · 64 bit · taşınabilir',
      cta: 'Windows için indirin',
      coming: '',
    },
    mac: {
      label: 'macOS',
      note: 'macOS 12+ · Universal · taşınabilir',
      cta: 'macOS için indirin',
      help: 'macOS uygulamayı açmıyor mu? Gatekeeper kılavuzunu okuyun',
    },
    release: {
      heading: 'Bu sürüm',
      version: 'Sürüm',
      file: 'Dosya',
      size: 'Boyut',
      sha: 'SHA-256',
      published: 'Yayınlandı',
      copy: 'Kopyala',
      copied: 'Kopyalandı',
      checking: 'En yeni sürüm getiriliyor…',
      live: 'canlı · GitHub API',
      cached: 'önbellek · 5 dk',
      snapshot: 'derleme anındaki görüntü',
      unavailable: 'Sürüm ayrıntılarına şu anda ulaşılamıyor — yukarıdaki düğme yine de çalışır.',
      allReleases: 'GitHub’daki tüm sürümler',
      shaNote: 'Bunu indirdiğiniz dosyayla karşılaştırın. İkisi tam olarak aynı olmalı — olmuyorsa dosyayı çalıştırmayın.',
    },
    gatekeeper: {
      heading: 'macOS uygulamayı açmıyor mu?',
      body: 'Apple tarafından onaylanmamış bir uygulamayı Gatekeeper kontrol ediyor. Birkaç tıkla açılır, terminal gerekmez.',
      cta: 'Adım adım kılavuzu gör',
    },
    smartscreen: {
      heading: 'Windows “bilinmeyen yayımcı” mı diyor?',
      body: 'İndirdiğiniz bir dosyayı ilk kez çalıştırırken Windows bir kez daha kontrol etmenizi ister. Bu, AiBOX için bir virüs uyarısı değil. Dört tıklama, sonrasında içeridesiniz.',
      cta: 'Adım adım kılavuzu açın',
    },
    integrity: {
      heading: 'Dosyanın gerçek olduğunu nasıl anlarsınız',
      body: 'Her sürüm dosyasının herkese açık bir SHA-256 sağlama toplamı vardır, yukarıda görünür. AiBOX ayrıca her indirmeyi kurmadan önce kendisi denetler.',
    },
    sources: {
      heading: 'İndirmek için üç yer, hangisi uygun olursa',
      lede: 'Üçü de aynı dosyayı, aynı SHA-256 ile verir. Önce GitHub’ı deneyin; yavaşsa ya da açılmıyorsa diğer ikisinden birini seçin.',
      default: 'Varsayılan',
      github: 'GitHub',
      githubNote: 'Varsayılan: herkese açık GitHub Releases sayfamızdan doğrudan.',
      zenodo: 'Zenodo',
      zenodoNote: 'Kalıcı DOI’li bir kopya tutan açık bilim arşivi.',
      official: 'aibox.im',
      officialNote: 'Kendi sunucumuz — bu sitede duran yedek kopya.',
    },
  },

  faq: {
    title: 'Sık sorulanlar',
    lede: 'İnsanların gerçekten sorduğu sorulara açık yanıtlar.',
    items: [
      {
        q: 'Komut yazmam gerekiyor mu?',
        a: 'Hayır. Her şey düğmelerle ve tıklamalarla yürür: bir uygulama seçin, ekrandaki adımları izleyin, istendiğinde API anahtarınızı yapıştırın. Terminali hiç açmazsınız.',
      },
      {
        q: 'Güvenli mi? API anahtarımı çalar mı?',
        a: 'Anahtarınız doğrudan kendi bilgisayarınızdaki uygulamanın kendi yapılandırma dosyasına yazılır; sonra uygulama sağlayıcınızla doğrudan konuşur. AiBOX onu hiçbir yere yüklemez ve hiçbir AiBOX sunucusuna gerek yoktur — istesek de okuyamazdık. İndirmenin kendisi doğrulanabilir: her sürüm SHA-256 sağlama değerini yayımlar ve AiBOX bir şey kurmadan önce onu denetler.',
      },
      {
        q: 'Yönetici hakkı gerekiyor mu?',
        a: 'Hayır. AiBOX taşınabilir: yükleyici yok, kayıt defterinde değişiklik yok, yönetici onayı yok. Yalnızca kendi veri klasörüne ve kurduğu uygulamalara yazar.',
      },
      {
        q: 'Nasıl kaldırırım?',
        a: 'AiBOX dosyasını silin — kaldırmanın tamamı bundan ibaret. Notlarını, isterseniz silebileceğiniz küçük bir veri klasöründe tutar. Kurduğunuz uygulamaları kaldırmayı her uygulamanın kendi içinden yaparsınız.',
        link: { href: '/feedback/', label: 'Bir şey mi bozuk? Bize yazın' },
      },
      {
        q: 'API anahtarım nerede duruyor?',
        a: 'Hedef uygulamanın yapılandırma dosyasında, kendi kullanıcı klasörünüzde. Dilediğiniz zaman açabilir, düzenleyebilir ya da silebilirsiniz. AiBOX onu hiçbir yere yüklemez.',
      },
      {
        q: 'İndirme yavaş, ya da kurulum ağ hatalarında takılıyor',
        a: 'Genelde bir ağ erişim sorunudur. Kısa bir öz denetim var, onu izleyin — iki dakika sürer ve çoğu durumu çözer.',
        link: { href: '/guides/network-selfcheck/', label: 'Ağ öz denetimini açın' },
      },
      {
        q: 'Windows “bilinmeyen yayımcı” diye uyarıyor — kötü bir şey mi?',
        a: 'Bu, SmartScreen’in imzasız uygulamalar için yaptığı iştir: Windows bu dosyayı daha önce hiç görmemiş. Dört tıklamayla geçersiniz; yukarıdaki sağlama toplamı dosyanın bizim olduğunu kanıtlar.',
        link: { href: '/guides/smartscreen/', label: 'SmartScreen kılavuzunu açın' },
      },
      {
        q: 'macOS “geliştirici doğrulanamıyor” diyor — yine de açabilir miyim?',
        a: 'Evet. Bu, Gatekeeper’ın Apple tarafından henüz onaylanmamış bir uygulamayı denetlemesidir. Uygulamalar klasöründe sağ tıklayıp Aç seçin, onaylayın; yine engelliyorsa Gizlilik ve Güvenlik bölümünde bir kez izin verin. Bir daha sormaz.',
        link: { href: '/guides/gatekeeper/', label: 'Gatekeeper kılavuzunu açın' },
      },
      {
        q: 'macOS’ta çalışıyor mu?',
        a: 'Evet. macOS derlemesi de var — macOS 12 ve üzeri, hem Intel hem Apple Silicon üzerinde çalışır, ve aynı taşınabilir dosya: indirin, Uygulamalar klasörüne sürükleyin, bitti.',
        link: { href: '/download/', label: 'İndirme sayfasına gidin' },
      },
      {
        q: 'Ne kadar tutuyor?',
        a: 'İndirme ücretsiz, ancak bir makinede açmak için bir etkinleştirme kodu gerekiyor (kod başına bir makine — geri bildirim sayfasından isteyebilirsiniz). Abonelik yok, yenilenecek bir şey de yok: yalnızca kendi API anahtarınızın arkasındaki model sağlayıcısına ödeme yaparsınız, yerel Ollama yolunda ise hiçbir şey.',
      },
      {
        q: 'Aynı kodu ikinci bir bilgisayarda kullanabilir miyim?',
        a: 'Bir kod bir makineyi açar. Yeni bir bilgisayara geçerseniz geri bildirim sayfasından bize yazın, kodu oraya taşıyoruz — kendiniz için ikinci bir kod almanız gerekmez.',
        link: { href: '/feedback/', label: 'Kodu taşımamızı isteyin' },
      },
      {
        q: 'Telefondaki bir dosyayı bilgisayara nasıl aktarırım?',
        a: 'AiBOX içinde Ayarlar → Telefon bölümünü açın (0.1.69 ve sonrası); bir QR kodu gösterir. Telefonun kamerasıyla okutun, telefonun tarayıcısında cryptokey.im adresini açın; iki cihaz kendi Wi-Fi ağınız üzerinden eşleşir — dosya doğrudan telefondan bilgisayara gider, bize hiçbir yere yüklenmez.',
      },
      {
        q: 'Bir şeyler ters gitti — şimdi ne olacak?',
        a: 'AiBOX bir hata gösterdiğinde, o ekranda “tek tıkla sorun bildir” düğmesine basın: neyin gönderileceğini önce görürsünüz ve hassas bilgiler önceden ayıklanmıştır. Tanılama dosyasını dışa aktarıp e-posta ile de gönderebilirsiniz. Bunları bir insan okuyor.',
        link: { href: '/feedback/', label: 'Sorun nasıl bildirilir' },
      },
    ],
  },

  apps: {
    title: 'Uygulama kataloğu',
    lede: 'AiBOX’un sizin için kurabildiği her şey — zorluk, platformlar ve durum bir bakışta.',
    sourceLive: 'canlı · registry üzerinden',
    sourceFallback: 'yer tutucu · registry kullanılamıyor',
    sourceNote: 'Veriler herkese açık GitHub registry (aibox-registry) deposundan gelir ve her gün yeniden denetlenir.',
    empty: 'Henüz yayınlanmış uygulama yok — registry hâlâ dolduruluyor.',
    viewGuide: 'Kılavuzu gör',
    categories: {
      coding: 'Kodlama asistanları',
      chat: 'Sohbet istemcileri',
      'local-llm': 'Yerel modeller',
      'local-server': 'Yerel sunucu',
      audio: 'Ses',
      video: 'Video',
      'image-tool': 'Görsel araçları',
      notes: 'Toplantı notları',
      translate: 'Çeviri',
      knowledge: 'Bilgi ve notlar',
      media: 'Medya ve yaratıcı',
      agent: 'Ajanlar ve geçitler',
      devtool: 'Geliştirici araçları',
      automation: 'Otomasyon',
      productivity: 'Üretkenlik',
      utility: 'Yardımcı programlar',
      other: 'Diğer',
    },
    searchPlaceholder: 'Uygulamalarda ara — ad veya kategori…',
    noMatches: 'Eşleşen yok — başka bir kelime deneyin ya da aramayı temizleyin.',
    clear: 'Temizle',
    ctaH: 'Bir şey kurulsun mu?',
    cta: 'AiBOX’u indirin',
  },

  landing: {
    hero: {
      eyebrow: 'Uygulama kılavuzu',
      cta: 'AiBOX’u indirin',
      jumpReq: 'Sistem gereksinimleri',
      jumpGuide: 'Kurulum kılavuzu',
      back: 'Kataloğa dön',
      iconNote: 'simge registry’den',
    },
    requirements: {
      heading: 'Sistem gereksinimleri',
      nodeH: 'Node.js sürümleri',
      bundledH: 'Ek çalışma zamanı gerekmez',
      bundled: 'Bu uygulama gereken her şeyi beraberinde getirir — kurulacak Node.js, Python ya da başka bir çalışma zamanı yok.',
      rec: 'Önerilen',
      ok: 'Destekleniyor',
      bad: 'Desteklenmiyor',
      nodeNote: 'Sizinki yok mu ya da çok mu eski? AiBOX yanına desteklenen bir Node.js kurar ve var olan sürümünüze dokunmaz.',
      osH: 'Platformlar',
      dataH: 'Yapılandırma ve veriler',
      configH: 'Yapılandırma dosyası',
      dataNote: 'Her şey kendi makinenizde kalır — hiçbir şey yüklenmez. Kaldırmak için bu klasörleri silin.',
      updatedH: 'Registry verileri güncellendi',
      placeholder: 'yer tutucu · registry kullanılamıyor',
    },
    install: {
      heading: 'Üç adımda kurun',
      steps: [
        {
          t: 'AiBOX’u kurun',
          d: 'Windows ve macOS için tek taşınabilir dosya. Çift tıklayın, çalışsın — yükleyici yok, yönetici hakkı yok. İlk açılışta tek bir etkinleştirme kodu istenir: bir kod bir makineyi açar; kodu geri bildirim sayfasından isteyebilirsiniz.',
          cta: 'İndirmeye gidin',
        },
        {
          t: '{name} seçin',
          d: 'AiBOX uygulama kataloğunu açın, {name} bulun ve Kur düğmesine basın. AiBOX makinenizde ne olduğunu denetler ve yalnızca eksik olanı kurar.',
          cta: '',
        },
        {
          t: 'Sihirbazı izleyin',
          d: 'AiBOX indirmeyi denetler. Masaüstü sihirbazı uygulamanız, sisteminiz ve sağlayıcınız için yapılandırma sunuyorsa orada gözden geçirip onaylayın. Elle kurmak isterseniz kılavuzu izleyin ve gereken bilgileri uygulamaya girin. Bitince bağlantıyı uygulamada sınayın.',
          cta: '',
        },
      ],
      done: 'Çalışana kadar kurulur.',
      manual: 'Elle yapmayı mı yeğlersiniz? Yazılı kılavuzun tamamı hemen aşağıda.',
      manualCta: 'Kılavuzu okuyun',
    },
    guide: {
      heading: 'Kurulum kılavuzu',
      lede: 'Aynı adımlar yazılı olarak — kendi hızınızda ilerleyin.',
      empty: 'Bu uygulamanın yazılı kılavuzu hâlâ hazırlanıyor. Yukarıdaki üç adım sizi çalıştırmaya yetiyor.',
    },
    providers: {
      heading: 'Model / API anahtarı kurulumu',
      lede: 'Kullanılabilir sağlayıcıları burada görün. Masaüstü sihirbazı kurulumunuz için yapılandırma sunuyorsa onu kullanın, yoksa uygulama kılavuzunu izleyerek yerelde ayarlayın.',
      local: 'Yerel model — API anahtarı gerekmez.',
      oauth: 'Bunun yerine hesabınızla oturum açın — kopyalanacak anahtar yok.',
      apiKey: 'Sağlayıcıdan bir API anahtarı almanız gerekir.',
      getKey: 'Anahtar alın',
      sharedWith: 'Aynı anahtar buradaki {count} uygulamada daha çalışır.',
      writtenTo: 'Katalogdaki yapılandırma yolu',
      /** TokensHubs 卡片说明（支持 openrouter 的应用在卡片区头部插卡；en/zh 成对） */
      tokensHubsDesc: 'OpenAI ve Anthropic uyumlu API — 49 model için tek anahtar, kullandığınız kadar kredi.',
      names: {
        openrouter: 'OpenRouter',
        TokensHubs: 'TokensHubs',
        anthropic: 'Anthropic (Claude)',
        openai: 'OpenAI',
        google: 'Google AI Studio',
        'claude-oauth': 'Claude aboneliği',
        ollama: 'Ollama (yerel)',
        'openai-compatible': 'OpenAI uyumlu her uç nokta',
        'nous-portal': 'Nous Portal',
        custom: 'Kendi uç noktanız',
      },
    },
    faq: {
      heading: 'Sık sorulan sorular',
      items: [
        {
          q: '{name} hangi platformlarda çalışır?',
          a: '{platforms} üzerinde çalışır — AiBOX ile bunlardan herhangi birine kurun.',
        },
        {
          q: '{name} kurmak ne kadar zor?',
          a: 'Zorluk 5 üzerinden {difficulty}. İndirmeyi ve kurulumu AiBOX yapar; size sihirbazı tıklamak ve uygulama isterse bir anahtar yapıştırmak kalır.',
        },
        {
          q: '{name} verilerimi nerede tutuyor?',
          a: 'Her şey kendi makinenizde kalır: {dataPaths}. Kaldırmak için bunları silin — hiçbir şey yüklenmez.',
        },
        {
          q: 'Bir şey çalışmıyor mu?',
          a: 'Eski kalmış bir adım, anlamadığınız bir hata, bir yazım hatası — bize yazın, bu sayfayı düzeltelim.',
          link: { href: '/feedback/', label: 'Sorun bildirin' },
        },
      ],
    },
    changelog: {
      heading: 'Sürüm ve güncellemeler',
      versionH: 'Geçerli sürüm',
      updatedH: 'Registry verileri güncellendi',
      upstreamH: 'Üst kaynak projeler',
      dailyNote: 'Sürüm numaralarını denetleyicimiz her 6 saatte yeniden kontrol eder — üst kaynak yeni bir sürüm yayınladığında bu sayfa onu izler.',
      /** 实时版本：浏览器端复查到更新的版本号时显示的小字 */
      liveNew: 'daha yeni sürüm · yeni denetlendi',
      /** 实时版本：构建戳 + 浏览器复查说明（{stamp} 由页面注入） */
      liveNote: 'Sayfa verileri {stamp} tarihinde derlendi; sayfayı açtığınızda tarayıcınız en yeni sürümü yeniden denetler.',
      unknown: 'kullanılamıyor',
    },
    feedback: {
      heading: 'Sorunuz ya da sorununuz mu var?',
      body: 'Yanlış bir adım, anlaşılmaz bir hata, bir yazım hatası — geri bildirim sayfasına gidin ya da e-posta yazın, biri ilgilenir.',
      cta: 'Geri bildirim sayfasını açın',
    },
  },

  chrome: {
    skip: 'İçeriğe geç',
  },
};

export default {
  ...dict,
  ...part0,
  ...part1,
  ...part2,
  ...part3,
  ...part4,
  ...part5,
  ...part6,
  ...part7,
  ...part8,
  ...part9,
} as PagesPartial;
