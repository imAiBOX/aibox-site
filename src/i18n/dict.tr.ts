// Türkçe site metinleri. Eksik anahtarları dict.ts içindeki mergeFallback İngilizceyle tamamlar.
const dictTr = {
  brand: 'AiBOX.im',
  brandSub: 'Taşınabilir AI araç kutusu',
  nav: {
    home: 'Ana sayfa',
    catalog: 'Uygulamalar',
    collections: 'Konular',
    topicCoding: 'AI kodlama araçları',
    topicLocalModels: 'Modelleri yerelde çalıştır',
    topicChatClients: 'Sohbet istemcileri',
    download: 'İndir',
    free: 'Ücretsiz kod',
    faq: 'Sık sorulanlar',
    about: 'Hakkında',
    feedback: 'Geri bildirim',
    privacy: 'Gizlilik',
  },
  hero: {
    title: 'Çalışana kadar kurar.',
    lede: 'Çoğu AI aracı size, terminalde yaşayan biri için yazılmış bir eğitim verir. AiBOX o kısmı kendisi yapar: makinenizi okur, eksikleri sırayla kurar, anahtarınızı yazar — ve uygulama gerçekten yanıt verene kadar devam eder.',
    cta: 'AiBOX\'u indir',
    ctaHint: 'Windows 10/11 · macOS 12+ · taşınabilir, yönetici hakkı yok, kayıt gerekmez',
    secondary: 'Uygulama kataloğuna göz at',
    logoAlt: 'AiBOX.im logosu — AiBOX.im yazı markasının üzerinde piksel robot yüzü',
  },
  shots: {
    title: 'Gerçekte nasıl görünüyor.',
    lede: 'macOS üzerinde AiBOX 0.1.73\'ten iki düzenlenmemiş ekran görüntüsü. Aynı ekranlar Windows\'ta da var.',
    catalogAlt: 'AiBOX uygulama seçme ekranı: bir arama kutusu, sayılı kategori filtreleri ve üstte 44 uygulama yazan bir başlık — hepsi tek bir etkinleştirme koduyla açılır.',
    catalogCap: 'Bir uygulama seçin. Her kategori canlı bir sayı taşır; tek etkinleştirme kodu tüm kataloğu kapsar.',
    netsecAlt: 'macOS üzerinde AiBOX Ayarlar › Ağ ve güvenlik: DNS çözümlemesinin başarısız olduğunu bildiren dört satırlık denetim ve altında “Otomatiğe döndür (önerilir)” ile “Genel DNS kullan” düğmeleri.',
    netsecCap: 'Ayarlar › Ağ ve güvenlik. Dört satır nerenin sorunlu olduğunu söyler; bir proxy aracı DNS\'i değiştirdiyse tek tıkla makine otomatiğe döner.',
  },
  steps: {
    title: 'Dört adım. Hepsi bu.',
    items: [
      {
        t: 'AiBOX\'u indir',
        d: 'Her platform için tek bir taşınabilir dosya. Çift tıklayın, çalışsın — yükleyici yok, yönetici onayı yok.',
      },
      {
        t: 'Bir kez etkinleştir',
        d: 'Bir etkinleştirme kodu bir makineyi açar. Bir kez yapıştırın, o kadar: hesap yok, abonelik yok, sonradan yenilenecek bir şey yok.',
      },
      {
        t: 'Bir uygulama seç',
        d: 'Katalogdan seçin. AiBOX hiçbir şeye dokunmadan önce makinenizde neler olduğunu denetler.',
      },
      {
        t: 'Ekrandaki adımları izle',
        d: 'Sırayla kurar, API anahtarınızı yazar ve uygulama gerçekten yanıt vermeden bitmiş saymaz.',
      },
    ],
    done: 'tamam',
  },
  why: {
    title: 'Eğitimi kendiniz izleseniz olmaz mı?',
    lede: 'Her eğitim, hâlihazırda kurulmuş bir makine için yazılır. İnsanların gerçekten takıldığı üç yer var — AiBOX buralarda ne yapıyor:',
    cards: [
      {
        h: 'Eğitimler makinenin hazır olduğunu varsayar',
        p: 'Hangi çalışma zamanı, hangi sürüm, nereye kurulacak, hangi değişken doldurulacak — peki ya eski bir sürüm zaten kuruluysa? AiBOX önce makineyi okur, eksiği bulur ve yalnızca onu kurar. Hâlihazırda kullandığınız Node, Python ve Git olduğu gibi kalır.',
      },
      {
        h: 'Yeşil tik, çalışan bir uygulama demek değil',
        p: 'AiBOX az önce yapılandırdığı uygulamadan gerçek bir istek gönderir ve ancak ondan sonra bitmiş sayar. Yanıt gelmezse hangi adımda takıldığını açıkça söyler — kendiniz okumanız gereken bir günlük dosyasıyla değil, sade bir dille.',
      },
      {
        h: 'Gerçekten bozulursa, bildirim tek tık',
        p: 'Sürüm, adım, hata kodu — bir şey gönderilmeden önce tüm metni siz görürsünüz; bize de “çalışmıyor” yerine somut bilgi ulaşır. Bunu bir insan okuyor ve düzeltme bir sonraki derlemede çıkıyor.',
      },
    ],
  },
  catalog: {
    title: 'Uygulama kataloğu',
    lede: 'Derleme sırasında herkese açık aibox-registry deposundan oluşturulur — yükleyicinin okuduğu veri kaynağının aynısı.',
    sourceLive: 'canlı · registry üzerinden',
    sourceFallback: 'yer tutucu · registry kullanılamıyor',
    difficulty: 'Zorluk',
    platforms: 'Platformlar',
    status: 'Durum',
    empty: 'Henüz yayınlanmış uygulama yok — registry hâlâ dolduruluyor.',
    difficultyLevel: (n: number) => `${n} / 5`,
    statusStable: 'kararlı',
    statusPreview: 'önizleme',
    statusBuilding: 'geliştiriliyor',
    statusPlanned: 'planlandı',
    statusAvailable: 'mevcut',
    statusReady: 'hazır',
    statusInstallable: 'kurulabilir',
  },
  home: {
    recommended: {
      title: 'Bunlarla başlayın',
      lede: 'Önce editoryal seçimler; ayarlanmadıysa gerçek indirme ve kurulum sayısına göre sıralanır.',
      count: (n: number) => `Başlamak için ${n} uygulama`,
      cta: 'Tüm uygulamaları gör',
      reasons: {
        beginnerOneKey: 'en kolay başlangıç · birden çok sağlayıcı için tek anahtar',
        oneKey: 'tek anahtar birden çok sağlayıcıda çalışır',
        beginner: 'düşük zorluk — ilk kurulum için ideal',
        popular: 'kullanıcılar arasında popüler',
        general: 'kurulduktan sonra hemen kullanılabilir',
      },
    },
    categories: {
      title: 'Kategoriye göre göz at',
      lede: 'Yükleyiciyle aynı veri kaynağı. Sayılar her derlemede güncellenir.',
      all: 'Tümü',
      jump: 'Bu kategoriye git',
    },
    allApps: {
      title: 'Tüm uygulamalar',
      count: (n: number) => `${n}`,
      open: 'Tüm uygulamaları göster',
      close: 'Listeyi gizle',
      hint: 'Katalogdaki her uygulama, kategoriye göre gruplanmış — bağlantılar JavaScript olmadan çalışsın diye sayfada tutuluyor.',
      searchPlaceholder: 'Tüm uygulamalarda ara — ad veya kategori…',
      noMatches: 'Eşleşen yok — başka bir kelime deneyin ya da aramayı temizleyin.',
      clear: 'Temizle',
      cta: 'Tam katalog sayfasını aç',
    },
  },
  footer: {
    note: 'Hesap gerekmez. İzleme çerezi yok.',
    copy: '© 2026 AiBOX.im · katalog verileri GitHub\'dan, sayfalar statik HTML olarak oluşturulur.',
    independent:
      'Aibox bağımsız bir topluluk projesidir ve listelenen uygulamaların resmî yapılarıyla bağlantılı değildir.',
    github: 'GitHub',
    linksTitle: 'Sayfalar',
    builtAt: 'Derleme',
    staleHint: 'Eski veri mi görüyorsunuz? Yenileyin',
  },
  labels: {
    viewGuide: 'Kılavuzu gör',
    appFolder: 'uygulamanın kendi klasörü',
    officialBrandMark: 'resmî marka işareti',
    statsPaused: 'İstatistikler duraklatıldı',
  },
  notice: {
    untranslated: (name: string) => `Bu sayfa henüz ${name} diline çevrilmedi — şimdilik İngilizce gösteriliyor.`,
    englishVersion: 'English',
    downloadUpgrade:
      'AiBOX v0.1.20 veya daha eski bir sürümü kullanıyorsanız önce güncelleyin. O zamana kadar OpenClaw, Cline, Continue, Pi veya Nanobot için resmî kaldırma yönergelerini izleyin. Bu uygulamaları AiBOX içinden kaldırmaktan veya yeniden kurmaktan kaçının.',
  },
  seo: {
    home: {
      title: 'AiBOX - Çalışana kadar kurar | aibox.im',
      desc: 'AiBOX masaüstü AI araçlarını sizin için kurar: bilgisayarınızı denetler, sırayla kurar, API anahtarınızı yazar ve çalıştığını kanıtlar. Taşınabilir, yönetici hakkı gerekmez.',
    },
    apps: {
      title: 'Uygulama kataloğu - AiBOX ile kurulabilen AI araçları | aibox.im',
      desc: 'AiBOX uygulama kataloğu: zorluk, platformlar ve durum bir bakışta. Veriler GitHub registry\'sinden gelir ve her gün denetlenir.',
    },
    collections: {
      coding: {
        title: 'Hangi AI kodlama aracını kullanmalısınız? — AiBOX ile kurun | aibox.im',
        desc: 'Yedi AI kodlama aracı karşılaştırıldı: VS Code içinde yaşayan, terminalinizde yaşayan, AI yerleşik editör. Hepsi AiBOX ile kurulabilir.',
      },
      localModels: {
        title: 'AI modellerini kendi bilgisayarınızda çalıştırın | aibox.im',
        desc: 'Açık AI modellerini kendi bilgisayarınızda çalıştırın — API anahtarı yok, fatura yok, veriler makinenizden çıkmaz. Önce bir motor, sonra onunla konuşan bir istemci seçin.',
      },
      chatClients: {
        title: 'AI ile sohbet — istemcinizi seçin | aibox.im',
        desc: 'Altı AI sohbet istemcisi karşılaştırıldı: günlük sohbet pencereleri, belleği ve MCP araçları olan tam çalışma alanları ve rol yapma ön yüzleri. Hepsi AiBOX ile kurulabilir.',
      },
    },
    download: {
      title: 'AiBOX indir - taşınabilir Windows ve macOS derlemeleri | aibox.im',
      desc: 'Windows veya macOS için AiBOX taşınabilir derlemesini indirin — yükleyici yok, yönetici hakkı gerekmez. Sürüm, SHA-256 sağlama toplamı ve SmartScreen / Gatekeeper kılavuzları dahil.',
    },
    faq: {
      title: 'Sık sorulanlar - terminal olmadan AI uygulamaları kurun | aibox.im',
      desc: 'Açık yanıtlar: terminal gerekir mi, güvenli mi, yönetici hakkı, kaldırma, API anahtarınız nerede durur, ağ sorunları.',
    },
    about: {
      title: 'AiBOX hakkında - bağımsız bir topluluk projesi | aibox.im',
      desc: 'AiBOX nedir, ne değildir: bağımsız bir topluluk projesi; taşınabilir ve masaüstü AI araçlarını gerçekten çalıştırır — her sürüm için SHA-256 sağlama değerleri yayınlanır.',
    },
    feedback: {
      title: 'Geri bildirim - e-posta ve uygulama içi sorun bildirimi | aibox.im',
      desc: 'Bir hata mı buldunuz, bitmeyen bir kurulum mu? Uygulamada tek tıkla sorun bildirimi kullanın ya da hi@aibox.im adresine yazın — kişisel verilerden arındırılmış tanılama en çok yardımcı olanı.',
    },
    giveaway: {
      title: "Ücretsiz etkinleştirme kodu dağıtımı | aibox.im",
      desc: "Her dağıtımda sınırlı sayıda etkinleştirme kodu açılır. İnsan doğrulamasını geçin, bir kez dokunun — kodu yalnızca kazanan kişi görür. Önce gelen alır.",
    },
    privacy: {
      title: 'Gizlilik - çerez yok, hesap yok, anahtarınız bizden geçmez | aibox.im',
      desc: 'AiBOX gizliliği: çerez yok, hesap yok, API anahtarınız makinenizde kalır, günlükler yerelde kalır ve burada sizi tanımlayan hiçbir şey yok.',
    },
    gatekeeper: {
      title: 'macOS uygulamayı engelledi - dört adımda sağ tıkla açın | aibox.im',
      desc: '“macOS geliştiriciyi doğrulayamıyor” dört adımda: sağ tık → Aç → Gizlilik ve Güvenlik bölümünde izin ver → tamam. Neden olduğu ve sağlama toplamının nasıl kontrol edileceği.',
    },
    smartscreen: {
      title: 'Windows SmartScreen uyarısı - dört adımda kurulumu sürdürün | aibox.im',
      desc: '“Windows bilgisayarınızı korudu” dört adımda: Daha fazla bilgi → Yine de çalıştır → onayla → aç. SHA-256 doğrulaması da dahil.',
    },
    netcheck: {
      title: 'Ağ öz denetimi - yavaş indirme ve kurulum hataları | aibox.im',
      desc: 'Yavaş indirme mi, kurulum ortasında ağ hatası mı? Beş kontrol: internet, GitHub\'a erişim, başka bir ağ, AiBOX\'un yansıya geçmesi, tanılamayı dışa aktarma.',
    },
    openclaw: {
      title: 'OpenClaw kurulum kılavuzu 2026 - terminal olmadan ayarlayın | aibox.im',
      desc: (pathCount: number, pathNames: string) =>
        `OpenClaw kurulum kılavuzu: üç adımda kurulum, API anahtarı için ${pathCount} yol (${pathNames}), sistem gereksinimleri ve sık sorulanlar.`,
    },
    landing: {
      title: (name: string) => `${name} kurulum ve ayar kılavuzu | aibox.im`,
      desc: (name: string, tagline: string) =>
        `${name} kurulum kılavuzu: üç adımda ayarlayın — ${tagline || 'sistem gereksinimleri, model kurulumu ve sık sorulanlar tek sayfada.'}`,
      descShort: (raw: string) => `${raw} — sistem gereksinimleri, sürümler ve sık sorulanlar.`,
    },
  },
};

export default dictTr;
