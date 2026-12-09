// 内容页片段：collections · Türkçe（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'collections'> = {
  collections: {
    coding: {
      title: 'AI ile kod yazma araçları',
      lede: 'AI ile birlikte kod yazmanın yedi yolu. Çalışma biçiminize uyanı seçin.',
      sourceNote: 'Aşağıdaki her araç AiBOX ile kurulur; Windows ve macOS üzerinde, indirmesi doğrulanarak.',
      pickTitle: 'Hangisini seçmeliyim?',
      viewGuide: 'Kılavuzu oku',
      backToCatalog: 'Tam uygulama kataloğuna dön',
      groups: [
        {
          title: 'Var olan düzenleyicinize eklenen eklentiler',
          note: 'Düzenleyici sizde kalır; AI içine taşınır.',
          items: {
            cline: {
              when: 'Gün boyu VS Code içindesiniz ve temkinli bir ajan istiyorsunuz',
              detail: 'Dosyaları değiştirir, komut çalıştırır ve web’e bakar; ama her adımdan önce size sorar.',
            },
            continue: {
              when: 'Hem tamamlama hem sohbet istiyorsunuz',
              detail: 'VS Code ve JetBrains eklentisi: sohbetle değişiklik, tamamlama, birden çok dosyada değişiklik.',
            },
          },
        },
        {
          title: 'Kendi terminali veya düzenleyicisi olanlar',
          note: 'Sizinkine eklemlenmek yerine kendi çalışma alanlarını getirirler.',
          items: {
            aider: {
              when: 'Terminalde ve git içinde yaşıyorsunuz',
              detail: 'Kabuğunuzda birlikte kod yazar, yazdıkça commit eder. Tüm büyük modellerle çalışır.',
            },
            zed: {
              when: 'Hızlı, AI’sı hazır bir düzenleyici istiyorsunuz',
              detail: 'Rust ile yazılmış yerel düzenleyici, anında açılır; ajan paneli vardır ve dış ajanlar bağlanabilir.',
            },
            codex: {
              when: 'OpenAI’ın kod ajanını istiyorsunuz',
              detail: 'Tek bir çalıştırılabilir dosya, kendi kendine yeter: işi verin, kodu değiştirsin ve komutları çalıştırsın.',
            },
            opencode: {
              when: 'Hem masaüstü uygulaması hem terminalde TUI istiyorsunuz',
              detail: 'MIT lisanslı; OpenRouter, Anthropic veya yerel bir modelle çalışır.',
            },
            pi: {
              when: 'Kendiniz şekillendirebileceğiniz bir ajan araç kutusu istiyorsunuz',
              detail: 'Tek tip model arayüzü, ajan döngüsü, TUI ve kod CLI’si; hepsi tek pakette, Node gerekmez.',
            },
          },
        },
      ],
      ctaH: 'Birini kurmak ister misiniz?',
      cta: 'AiBOX indir',
    },
    chatClients: {
      title: 'AI ile sohbet: hangi istemci?',
      lede: 'Birbirine hiç benzemeyen altı sohbet istemcisi. Onlarla gerçekte ne yapmak istediğinize göre seçin.',
      sourceNote: 'Aşağıdaki her araç AiBOX ile kurulur; Windows ve macOS üzerinde, indirmesi doğrulanarak.',
      pickTitle: 'Hangisini seçmeliyim?',
      viewGuide: 'Kılavuzu oku',
      backToCatalog: 'Tam uygulama kataloğuna dön',
      groups: [
        {
          title: 'Gündelik sohbet',
          note: 'Düz sohbet pencereleri; model sağlayıcısını istediğiniz an değiştirin.',
          items: {
            chatbox: {
              when: 'Küçük ve temiz bir sohbet penceresi istiyorsunuz',
              detail: 'Hafif ve basit: anahtarı kendiniz getirirsiniz, sohbetleriniz makinenizde kalır.',
            },
            'cherry-studio': {
              when: 'Masaüstünde özenli bir çalışma alanı istiyorsunuz',
              detail: 'Sohbet, kod yazma yardımı ve çeviri tek uygulamada; birçok sağlayıcı aynı anda bağlı.',
            },
          },
        },
        {
          title: 'Dolu dolu çalışma alanları',
          note: 'Sohbetten fazlası: kendi belgeleriniz, aynı anda birkaç ajan, hafıza ve MCP araçları.',
          items: {
            lobechat: {
              when: 'Tek istemcide olabildiğince çok özellik istiyorsunuz',
              detail: 'Beş bulut sağlayıcı artı yerel Ollama; çok ajanlı sohbetler, hafıza ve MCP araçlarıyla.',
            },
            jan: {
              when: 'İnternet olmadan da çalışmaya devam etsin istiyorsunuz',
              detail: 'Önce çevrimdışı çalışan bir alan: sohbetler, belgeler ve asistanlar makinenizde kalır.',
            },
            'anything-llm': {
              when: 'Kendi dosyalarınız hakkında soru sormak istiyorsunuz',
              detail: 'Belgeleri bırakın, size özel bir bilgi tabanına dönüşsünler; yanıtlar kaynağını gösterir.',
            },
          },
        },
        {
          title: 'Rol yapma',
          note: 'Karakterlerin yürüttüğü sohbet; «sor, yanıt al» işinden farklı bir iş.',
          items: {
            sillytavern: {
              when: 'Karakterlerin yürüttüğü hikâyeler istiyorsunuz',
              detail: 'Makinenizdeki tarayıcıda, yerel olarak çalışır. Önce Git ve Node.js 18+ gerekir; buradaki tek hazırlık adımı.',
            },
          },
        },
      ],
      ctaH: 'Birini kurmak ister misiniz?',
      cta: 'AiBOX indir',
    },
    localModels: {
      title: 'AI modellerini kendi bilgisayarınızda çalıştırın',
      lede: 'API anahtarı yok, aylık fatura yok, veri makinenizden çıkmıyor: önce bir motor, sonra onunla konuşan bir istemci seçin.',
      sourceNote: 'Aşağıdaki her araç AiBOX ile kurulur; Windows ve macOS üzerinde, indirmesi doğrulanarak.',
      pickTitle: 'Nasıl bir araya geliyor',
      viewGuide: 'Kılavuzu oku',
      backToCatalog: 'Tam uygulama kataloğuna dön',
      groups: [
        {
          title: 'Adım 1: modeli çalıştıran motor',
          note: 'Önce bunlardan birini kurun. Modelin verisini indirir ve makinenizde çalıştırır.',
          items: {
            ollama: {
              when: 'En kolay yolu ve en çok model seçeneğini istiyorsunuz',
              detail: 'Tek komutla binlerce açık model (Llama, Qwen, Gemma…) çalışır. Görsel ve video araçlarının da temelidir.',
            },
            gpt4all: {
              when: 'Arayüzü rahat bir masaüstü uygulaması istiyorsunuz',
              detail: 'Nomic’in çevrimdışı uygulaması: hiç API çağrısı yapmadan sohbet edin ve yerel belge kitaplıkları kurun.',
            },
            llamafile: {
              when: 'Mümkün olan en az yer kaplasın istiyorsunuz',
              detail: 'Mozilla’nın tek dosyalık çalıştırıcısı: bir çalıştırılabilir dosya ve bir GGUF dosyası, koca bir sohbet sunucusu hazır.',
            },
          },
        },
        {
          title: 'Adım 2: ona bağlanan istemciler',
          note: 'Ücretli bulut API’si yerine yerel motorla (Ollama) konuşurlar.',
          items: {
            chatbox: {
              when: 'Temiz bir sohbet penceresi istiyorsunuz',
              detail: 'Yerel Ollama modellerinize ve bulut sağlayıcılarına bağlanan masaüstü sohbet istemcisi.',
            },
            'cherry-studio': {
              when: 'Birçok sağlayıcıyı tek yerde istiyorsunuz',
              detail: 'Çok modelli masaüstü istemcisi: bulut API’leri ve kendi yerel modelleriniz yan yana.',
            },
            lobechat: {
              when: 'Kendi barındırdığınız bir web sohbeti istiyorsunuz',
              detail: 'Açık kaynak sohbet arayüzü; makinenizde ya da bir sunucuda çalıştırabilirsiniz.',
            },
          },
        },
      ],
      ctaH: 'Birini kurmak ister misiniz?',
      cta: 'AiBOX indir',
    },
  },
};
export default part;
