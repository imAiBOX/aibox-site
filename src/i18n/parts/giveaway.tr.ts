// 内容页片段：giveaway · tr
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'giveaway'> = {
  giveaway: {
  "title": "Ücretsiz etkinleştirme kodu dağıtımı",
  "lede": "Her dağıtımda sınırlı sayıda etkinleştirme kodu açılır. İnsan doğrulamasını geçin, bir kez dokunun — kodu yalnızca kazanan kişi görür. Önce gelen alır.",
  "status": {
    "loading": "Dağıtım durumu kontrol ediliyor…",
    "none": "Şu anda etkin bir dağıtım yok. Birazdan tekrar bakın.",
    "scheduled": "Sonraki dağıtıma kalan",
    "active": "Dağıtım açık — önce gelen alır",
    "paused": "Dağıtım duraklatıldı — birazdan tekrar bakın",
    "ended": "Bu dağıtım sona erdi",
    "soldOut": "Bu dağıtımdaki tüm kodlar tükendi",
    "unavailable": "Dağıtım hizmeti geçici olarak kullanılamıyor. Birazdan yenileyin.",
    "turnstileMissing": "İnsan doğrulaması henüz ayarlanmadı, bu yüzden alma geçici olarak kapalı.",
    "turnstileLoading": "İnsan doğrulaması yükleniyor…"
  },
  "labels": {
    "masked": "Kod yalnızca kazanana görünür — başkası göremez",
    "maskedHint": "Bir dokunuş bir kod alır. Önce gelen alır.",
    "remaining": "Kalan",
    "claimed": "Alınan",
    "activated": "Etkinleştirilen",
    "unit": "kod",
    "dailyRule": "Günde {{daily}} kod · {{days}} gün",
    "nextDrop": "Sonraki parti: {{time}}",
    "startsAt": "İlk parti: {{time}}",
    "latestClaimed": "Son kod: alındı — AiBOX’ta etkinleştirme bekliyor",
    "latestActivated": "Son kod: etkinleştirildi ✓",
    "latestNone": "Henüz kimse almadı — ilk siz olun",
    "verified": "Doğrulandı",
    "verifying": "Doğrulanıyor…",
    "turnstileHint": "Botlara karşı kısa insan doğrulaması. Bir saniye sürer.",
    "beforeStart": "Dağıtım henüz başlamadı. Geri sayım sürüyor.",
    "liveNow": "Şimdi açık — almak için dokunun",
    "waitNext": "Sonraki partiye kalan"
  },
  "timezones": {
    "label": "Görüntüleme saat dilimi",
    "hint": "Etkinlik düzenleyici tarafından Pekin saatine göre ayarlanır; bu sayfadaki tüm saatler seçtiğiniz dilime çevrilir (varsayılan UTC).",
    "utc": "UTC",
    "beijing": "Pekin",
    "tokyo": "Tokyo",
    "london": "Londra",
    "berlin": "Berlin",
    "newYork": "New York",
    "losAngeles": "Los Angeles",
    "sydney": "Sidney"
  },
  "claim": {
    "badge": "Kazandınız!",
    "button": "Bir kod al",
    "busy": "Alınıyor…",
    "codeLabel": "Etkinleştirme kodunuz",
    "codeHint": "Yalnızca size ve bu ekranda bir kez gösterilir. Şimdi kopyalayın — sayfadan çıkar veya yenilerseniz bir daha görünmez.",
    "copy": "Kodu kopyala",
    "copied": "Kopyalandı",
    "stepsH": "Üç adımda etkinleştirin",
    "steps": [
      "AiBOX’ı açın → Ayarlar → Etkinleştirme.",
      "Bu 8 karakterlik etkinleştirme kodunu kutuya yapıştırın.",
      "Etkinleştir’e basın. Bu makine açıldı; ileride geri yükleme için kodu saklayın."
    ],
    "warning": "Bu kodu paylaşmayın. Bir kod yalnızca bir makineyi açar — başkası önce kullanırsa sizde çalışmaz."
  },
  "errors": {
    "turnstile-failed": "İnsan doğrulaması geçilemedi. Doğrulamayı tamamlayıp tekrar deneyin.",
    "rate-limited": "Ağınızdan çok fazla deneme yapıldı. {{minutes}} dakika bekleyip tekrar deneyin.",
    "session-required": "Sayfa oturumunuz sona erdi. Sayfayı yenileyip tekrar doğrulayın.",
    "already-claimed": "Bu dağıtımda zaten bir kod aldınız. Sıradakini başkasına bırakın!",
    "ip-limit": "Bu ağ, bu dağıtım için alma sınırına ulaştı.",
    "daily-empty": "Bugünün partisi az önce tükendi. Sonraki dağıtım saatinde tekrar gelin.",
    "sold-out": "Bu dağıtımdaki tüm kodlar alındı.",
    "not-started": "Dağıtım henüz başlamadı.",
    "paused": "Dağıtım duraklatıldı.",
    "ended": "Bu dağıtım sona erdi.",
    "no-campaign": "Şu anda etkin bir dağıtım yok.",
    "bad-request": "İstek tamamlanmadı. Sayfayı yenileyip tekrar deneyin.",
    "unavailable": "Dağıtım hizmeti geçici olarak kullanılamıyor. Birazdan tekrar deneyin.",
    "generic": "Bir sorun oluştu. Sayfayı yenileyip tekrar deneyin."
  },
  "rulesH": "Dağıtım nasıl işler",
  "rules": [
    "Her gün o günün partisi planlanan saatte açılır (seçilen saat diliminde gösterilir; varsayılan UTC). Alınmayan kodlar tükenene kadar kullanılabilir kalır.",
    "İnsan doğrulamasını geçin, ardından «Bir kod al»a dokunun. Kodu yalnızca alan kişi görür.",
    "Bir kod yalnızca bir makineyi açar — AiBOX → Ayarlar → Etkinleştirme bölümüne girin.",
    "Ücretsiz kodlar kendi partisindeki normal AiBOX etkinleştirme kodlarıdır; normal satın alınan veya dağıtılan kodlar etkilenmez."
  ],
  "footerNote": "Bir kod bir makine. Ücretsiz kodlar kendi partisindeki normal AiBOX kodlarıdır ve satın alınan kodları etkilemez. Etkinlik Pekin saatine göre ayarlanır; bu sayfa tüm saatleri seçtiğiniz dilime çevirir (varsayılan UTC).",
  "back": "Ana sayfaya dön"
},
};
export default part;
