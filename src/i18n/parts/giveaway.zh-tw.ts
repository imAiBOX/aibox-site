// 内容页片段：giveaway · zh-tw
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'giveaway'> = {
  giveaway: {
  "title": "免費搶啟用碼",
  "lede": "每批限量發放啟用碼：通過人機驗證，點一下「搶一張」，碼只會顯示給搶到的人。先搶先贏。",
  "status": {
    "loading": "正在查看活動狀態…",
    "none": "目前沒有進行中的活動，請稍後再來。",
    "scheduled": "距離下一批開始",
    "active": "活動進行中 · 先搶先贏",
    "paused": "活動暫停中，請稍後再來",
    "ended": "本期活動已結束",
    "soldOut": "本期啟用碼已全部搶完",
    "unavailable": "搶碼服務暫時無法使用，請稍後重新整理再試。",
    "turnstileMissing": "人機驗證尚未設定，搶碼暫時關閉。",
    "turnstileLoading": "正在載入人機驗證…"
  },
  "labels": {
    "masked": "碼只在你搶到後出現，其他人看不到",
    "maskedHint": "點一下搶一張，先搶先贏。",
    "remaining": "待搶",
    "claimed": "已搶",
    "activated": "其中已兌換",
    "unit": "張",
    "dailyRule": "每天 {{daily}} 張 · 共 {{days}} 天",
    "nextDrop": "下一批發放：{{time}}",
    "startsAt": "首日發放：{{time}}",
    "latestClaimed": "最近一張：已被搶，等待在 AiBOX 中啟用",
    "latestActivated": "最近一張：已被兌換 ✓",
    "latestNone": "還沒有人搶，快來搶第一張",
    "verified": "驗證通過",
    "verifying": "正在驗證…",
    "turnstileHint": "快速人機驗證，擋住腳本刷碼，只需一秒。",
    "beforeStart": "活動還沒開始，倒數中。",
    "liveNow": "現在可以搶",
    "waitNext": "下一批還有"
  },
  "timezones": {
    "label": "時間顯示時區",
    "hint": "活動由後台按北京時間設定；本頁所有時間會換算成你選擇的時區顯示（預設 UTC）。",
    "utc": "UTC",
    "beijing": "北京",
    "tokyo": "東京",
    "london": "倫敦",
    "berlin": "柏林",
    "newYork": "紐約",
    "losAngeles": "洛杉磯",
    "sydney": "雪梨"
  },
  "claim": {
    "badge": "搶到了！",
    "button": "搶一張啟用碼",
    "busy": "正在搶碼…",
    "codeLabel": "你的啟用碼",
    "codeHint": "只顯示給你、只在這個頁面顯示這一次。請立刻複製或記下——離開或重新整理本頁後不會再次顯示。",
    "copy": "複製啟用碼",
    "copied": "已複製",
    "stepsH": "三步完成啟用",
    "steps": [
      "開啟 AiBOX → 設定 → 啟用。",
      "把這串 8 位啟用碼貼到輸入框。",
      "點「啟用」。這台機器立即解鎖；請保存好啟用碼，日後還原本機時會用到。"
    ],
    "warning": "請勿轉發給他人：一張碼只能解鎖一台機器，被別人先用掉後你就無法再用了。"
  },
  "errors": {
    "turnstile-failed": "人機驗證沒有通過，請重新完成驗證再試。",
    "rate-limited": "你的網路嘗試次數過多，請等 {{minutes}} 分鐘後再試。",
    "session-required": "頁面工作階段已過期，請重新整理頁面並重新驗證。",
    "already-claimed": "你在這場活動中已經搶到過一張了，把機會留給別人吧！",
    "ip-limit": "這個網路在本場活動的領取數量已達上限。",
    "daily-empty": "今天這一批剛被搶完，下一批到點再來。",
    "sold-out": "本場活動的啟用碼已全部搶完。",
    "not-started": "活動還沒開始。",
    "paused": "活動暫停中。",
    "ended": "本期活動已結束。",
    "no-campaign": "目前沒有進行中的活動。",
    "bad-request": "請求沒有成功，請重新整理頁面再試。",
    "unavailable": "搶碼服務暫時無法使用，請稍後再試。",
    "generic": "出了點問題，請重新整理頁面再試。"
  },
  "rulesH": "活動規則",
  "rules": [
    "每天按首日發放時間放出當天這一批（按頁面所選時區顯示，預設 UTC）；沒搶完的碼會留到後面繼續可搶，搶完為止。",
    "通過人機驗證後點擊「搶一張啟用碼」；碼只顯示給搶到的人。",
    "一張啟用碼只能解鎖一台機器：在 AiBOX → 設定 → 啟用 裡輸入。",
    "免費碼是獨立批次的普通 AiBOX 啟用碼，不影響正常購買或線下發放的啟用碼。"
  ],
  "footerNote": "一碼一機。免費碼是獨立批次的普通 AiBOX 啟用碼，不影響正常購買/發放的碼。後台按北京時間設定活動，本頁會把所有時間換算成你選擇的時區（預設 UTC）。",
  "back": "返回首頁"
},
};
export default part;
