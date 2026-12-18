# 内容页译文约定（src/i18n/parts/）

按「组 × 语种」并行产出译文时，所有产出都必须遵守这份约定，否则同一个站点里
不同页面会出现互相矛盾的措辞。

## 硬规则

1. **结构与 en 完全一致**：键集合、数组长度、嵌套层级。不要增删键——`parts.test.mjs` 会挂。
2. **占位符原样保留**：en 里 `{count}` / `{n}` / `{name}` 这类花括号占位符，译文里必须
   一模一样出现（数量一致），不要翻译占位符本身。
3. **不是逐字直译**：目标读者是「不懂技术的普通人」。宁可句子短一点、主语明确一点。
4. **术语一致**：见下表。表里没有的名词，同一次产出里保持同一译法。
5. **不要新增营销承诺**：不写 en 里没有的「最快/最强/永久免费/100% 安全」这类绝对说法。
6. **品牌与产品名不译**：AiBOX、Windows、macOS、OpenClaw、ComfyUI、Telegram、WhatsApp、
   GitHub、Node.js、Python、SmartScreen、Gatekeeper、npx、bat、app、venv 等保持英文。
7. **标点用目标语言的常规**：日文用「、」「。」，中文（含繁体）用「，」「。」，
   其它用该语言的常规标点；不要混用英文逗号。
8. **不要出现内部工程词**：不得出现 `telemetry`、`admin`、`registry 后台`、`KV`、`D1`、
   `wrangler`、内部文档名、内部人名。对外的「registry」中文写作「应用目录」。
9. **品牌副名「智能盒子」不要硬编码**：非中文页面不写「中文名：智能盒子」，也不要在任何语种保留这四个汉字；去掉「中文名」标签，按目标语种意译（见下表，如英 Smart Box、日 スマートボックス、韩 스마트 박스）。中文（简/繁）页面直接写「智能盒子」。

## 术语表

| 英文 | zh-CN | zh-TW | ja | ko | de | fr | es | pt | id | hi | vi | tr |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 智能盒子 (brand nickname) | 智能盒子 | 智能盒子 | スマートボックス | 스마트 박스 | intelligente Box | boîte intelligente | caja inteligente | caixa inteligente | kotak pintar | स्मार्ट बॉक्स | Hộp thông minh | Akıllı Kutu |
| API key | API key | API key | APIキー | API 키 | API-Schlüssel | clé API | clave API | chave de API | kunci API | API कुंजी | khóa API | API anahtarı |
| administrator rights | 管理员权限 | 系統管理員權限 | 管理者権限 | 관리자 권한 | Administratorrechte | droits d'administrateur | permisos de administrador | direitos de administrador | hak administrator | व्यवस्थापक अधिकार | quyền quản trị | yönetici hakları |
| portable | 绿色免安装 | 免安裝 | ポータブル | 포터블 | portabel | portable | portable | portátil | portabel | पोर्टेबल | di động (portable) | taşınabilir |
| download | 下载 | 下載 | ダウンロード | 다운로드 | herunterladen | télécharger | descargar | baixar | unduh | डाउनलोड | tải về | indir |
| install | 安装 | 安裝 | インストール | 설치 | installieren | installer | instalar | instalar | pasang | इंस्टॉल | cài đặt | kur |
| uninstall | 卸载 | 解除安裝 | アンインストール | 제거 | deinstallieren | désinstaller | desinstalar | desinstalar | hapus pemasangan | अनइंस्टॉल | gỡ cài đặt | kaldır |
| app catalog | 应用目录 | 應用程式目錄 | アプリ一覧 | 앱 목록 | App-Katalog | catalogue d'applications | catálogo de aplicaciones | catálogo de aplicativos | katalog aplikasi | ऐप सूची | danh mục ứng dụng | uygulama kataloğu |
| FAQ | 常见问题 | 常見問題 | よくある質問 | 자주 묻는 질문 | FAQ | FAQ | preguntas frecuentes | perguntas frequentes | tanya jawab | सामान्य प्रश्न | câu hỏi thường gặp | SSS |
| issue (GitHub) | Issue | Issue | Issue | 이슈 | Issue | ticket | incidencia | issue | issue | इश्यू | issue | issue |
| click | 点击 | 點選 | クリック | 클릭 | klicken | cliquer | hacer clic | clicar | klik | क्लिक करें | nhấp | tıklayın |
| back to home | 回到首页 | 回到首頁 | ホームに戻る | 홈으로 | Zur Startseite | Retour à l'accueil | Volver al inicio | Voltar ao início | Kembali ke beranda | होम पर वापस | Về trang chủ | Ana sayfaya dön |

## 输出方式

只写自己那一组的那 11 个文件（`src/i18n/parts/<group>.<lang>.ts`），不要碰别的文件。
写完后跑 `node --test src/i18n/parts.test.mjs` 自检（结构/数组长度/占位符/非照抄四条）。
