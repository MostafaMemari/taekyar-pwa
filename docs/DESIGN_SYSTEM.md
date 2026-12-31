# سیستم طراحی تک یار

سند مرجع توکن ها، تایپوگرافی، رنگ، شکل و سایه. این سند وضعیت واقعی کد را توصیف می کند، نه ایده آل را؛ هر شکاف در بخش «شکاف ها» با مسیر فایل و شدت آمده است.

مرجع اجرایی: `src/app/globals.css` (1429 خط، 575 اعلان متغیر CSS، 146 اعلان `--ui-*` با 60 نام مستقل)، `src/lib/theme.ts`، `src/lib/theme-store.ts`.
قواعد رفتاری پروژه در `AGENTS.md` است؛ این سند آن ها را بازنویسی نمی کند، فقط معماری توکن را مستند می کند.

---

## 1. لایه های توکن

| لایه | پیشوند | نمونه | محل تعریف | مصرف |
|---|---|---|---|---|
| Primitive | `--ak-*` | `--ak-500`, `--ak-600` | `globals.css:670+`، یک بلوک برای هر اکسنت | فقط داخل لایه semantic و `--ui-brand-*` |
| Primitive | `--ink-1..8` | `--ink-1`, `--ink-5` | `globals.css:260`, `.dark:567` | فقط از طریق `--color-ink-*` |
| Primitive | `--surface-1..4`, `--line-1..3` | `--surface-2` | `globals.css:252`, `.dark:559` | کارت، فیلد، جداکننده |
| Primitive | `--st-*` | `--st-green`, `--st-red-soft` | `globals.css:268` | `--color-success|warning|danger|info` |
| Semantic | `--color-*` | `--color-brand-500`, `--color-ink-body`, `--color-danger-soft` | `@theme inline`، `globals.css:71-147` | کلاس های Tailwind (`bg-brand-50`، `text-ink-subtle`) |
| Component | `--ui-*` | `--ui-card-radius`, `--ui-button-bg` | `globals.css:338-409` و هر پریست | `Card`, `Button`, `Input`, `Badge`, `Sheet`, `coach-tabbar` |

قاعده: پریست هرگز `--primary` یا `--border` را عوض نمی کند؛ `--ink-8` را عوض می کند و `--border` از آن پیروی می کند، تا انتخاب اکسنت با تغییر پریست از بین نرود.

### تعداد و پوشش
- 3 پریست: `graphite` (بدون اتریبیوت، `:root`)، `glass`، `pomegranate` (انار).
- هر پریست یک بلوک روشن (`[data-preset="..."]`) و یک بلوک تاریک (`.dark[data-preset="..."]`) دارد. `graphite` فقط `:root` + `.dark` است.
- اکسنت: 5 گزینه (`crimson`, `orange`, `gold`, `emerald`, `blue`) با 11 پله `--ak-50..950`. اکسنت پیش فرض `crimson` است و رنگ برند `#ce004f` روی پله `--ak-600` می نشیند؛ `--primary` و `--ui-brand-bg` از همین پله/لنگرها می آیند و رنگ برند در هیچ پریستی بازنویسی نمی شود.
- شعاع: فقط از پریست می آید (`--radius`: `graphite` 0.625rem، `glass` 0.875rem، `pomegranate` 1.1rem). همه `--ui-*-radius` از آن مشتق می شوند و انتخاب دستی شعاع وجود ندارد، پس تغییر پریست شکل کل رابط را یکجا عوض می کند.

### 1.1 معماری پریست و توسعه پذیری

**منبع واحد:** `DESIGN_PRESETS` در `src/lib/theme.ts`. هر عضو فقط `id`، `label`، `hint`، `swatch` و `attribute` دارد. `attribute` مقدار `data-preset` است و `null` یعنی پریست پیش فرض؛ دقیقا یک عضو `null` دارد و باید عضو اول باشد. `id` و `attribute` لازم نیست یکسان باشند؛ نگاشت ذخیره سازی و init script از همین رجیستری ساخته می شوند. `DesignPresetId` از همین آرایه استنتاج می شود، نه از یک union دستی.

**منبع توکن ها:** `globals.css`؛ یک بلوک روشن و یک بلوک تاریک برای هر پریست غیر پیش فرض. تنها جای دیگری که یک پریست تعریف می شود همین است؛ هیچ کامپوننت، صفحه، سوییچ یا نقشه رنگی جداگانه وجود ندارد. `DESIGN_PRESET_SWATCH` حذف شده و سواچ preview از فیلد `swatch` همان رجیستری می آید.

**افزودن پریست جدید (فقط دو فایل):**
1. یک عضو به `DESIGN_PRESETS` اضافه کنید (`id`، `label`، `hint`، `swatch`، `attribute`). اگر پریست پیش فرض عوض نمی شود، `attribute` یکتا و غیر `null` بدهید. `id` می تواند با `attribute` متفاوت باشد.
2. در `globals.css` بلوک `[data-preset="<attribute>"]` و بلوک `.dark[data-preset="<attribute>"]` را با توکن ها اضافه کنید.

هیچ تغییر TypeScript، union، switch، شرط کامپوننتی، صفحه یا preview لازم نیست؛ picker با `DESIGN_PRESETS.map` رندر می شود، شمارش «N سبک» از طول آرایه می آید، init script نگاشت id به attribute را از رجیستری می سازد و `applyDesignPreset` عمومی است.

**توکن های الزامی:** `PRESET_REQUIRED_TOKENS` فهرست حداقلی هر بلوک روشن است (`--canvas`، `--surface`، `--surface-2`، `--line-1`، `--line-3`، `--field-bg`، `--field-line`، `--card-line`، `--radius`، `--ui-card-bg`، `--ui-card-radius`، `--ui-control-radius`، `--ui-button-radius`، `--ui-nav-bg`، `--ui-nav-radius`، `--ui-sheet-radius`) و `PRESET_DARK_REQUIRED_TOKENS` حداقل بلوک تاریک (`--canvas`، `--surface`). پریست پیش فرض در برابر `:root` و `.dark` سنجیده می شود.

**اعتبارسنجی:** `assertDesignPresetRegistry()` در بارگذاری ماژول، شناسه/attribute تکراری، نبود پیش فرض یکتا و نبود پیش فرض در جایگاه اول را با خطا متوقف می کند؛ id و attribute مستقل بررسی می شوند و برابری آن ها الزام نیست. `validateDesignPresets()` در حالت development از `ThemeProvider` صدا زده می شود و با خواندن قواعد استایل، نبود هر توکن الزامی را در کنسول گزارش می کند؛ در production اجرا نمی شود.

**جریان اعمال:** `THEME_INIT_SOURCE` پیش از hydration شناسه ذخیره شده (`ty-preset`) را با نگاشت رجیستری به `data-preset` تبدیل می کند و فقط attributeهای ثبت شده را روی `<html>` می گذارد (بدون پرش تم)؛ `ThemeProvider` بعد از mount با `sync()` وضعیت را از DOM/localStorage می خواند؛ picker فقط `setPreset` را صدا می زند و `applyDesignPreset` attribute و کلید `ty-preset` را تنظیم یا برای پریست پیش فرض پاک می کند. صفحه `/coach/settings/appearance` گزینه های پریست را مستقیما از `DESIGN_PRESETS` رندر می کند و سواچ هر گزینه از فیلد `swatch` همان رجیستری می آید.

**fallback پریست های حذف شده:** اگر `ty-preset` مقدار یک شناسه ثبت نشده داشته باشد (کلیدی از نسخه قبلی که دیگر در `DESIGN_PRESETS` نیست)، init script آن را نادیده می گیرد و `readPreset()` به پریست پیش فرض (گرافیت) برمی گردد؛ نه خطای runtime رخ می دهد نه تم خراب می شود. مقدار ذخیره شده کاربر بدون درخواست بازنویسی نمی شود و فقط با انتخاب بعدی پریست جایگزین می شود.

**پریست در برابر تنظیمات مستقل:** پریست سطوح، خطوط، جوهر، سایه، حرکت، شعاع (`--radius`) و لایه `--ui-*` را عوض می کند. اکسنت (`--ak-*` / `data-accent`)، حالت روشن/تاریک (`.dark`)، فونت (`data-font`) و نمایش نوار پایین (`data-tabbar`) مستقل می مانند. تغییر پریست اکسنت یا فونت را پاک نمی کند و شعاع را از بلوک توکن خودش می آورد.

---

## 2. تایپوگرافی

| مورد | مقدار | محل |
|---|---|---|
| فونت پیش فرض | `Dastkhat` | `--app-font`، `globals.css:217` |
| فونت جایگزین | `IRANYekan` | `public/fonts/iranyekan/`، `FONTS` در `theme.ts:179` |
| بارگذاری | `@font-face` با `font-display: swap` | `globals.css:7-24` |
| وزن ها | 100 تا 900 (فونت متغیر؛ وزن های مصرفی 400 / 500 / 700 / 800) | `public/fonts/dastkhat/` |
| مقیاس | ۱۰ نقش توکنی روی ۹ اندازه متمایز | `@theme`، `globals.css:149-180` |
| نقش ها | `.type-*` در `@layer components` | `globals.css:184-244` |
| اعداد | `tabular-nums` در جدول ها و آمار | `type-numeric` و کلاس موردی |

### 2.1 نقش های اندازه

| نقش | اندازه | ارتفاع خط | وزن | مصرف |
|---|---:|---:|---:|---|
| `type-display` | 32 | 36 | 800 | برند صفحه خوش آمد |
| `type-title-auth` | 24 | 34 | 800 | عنوان ورود/ثبت نام |
| `type-title` | 21 | 30 | 800 | نقش پایه؛ `page-title` با وزن `--ui-heading-weight` |
| `type-numeric` | 19 | 24 | 800 | آمار، OTP |
| `type-heading` | 17 | 26 | 700 | عنوان شیت/فرم داخلی |
| `type-section` | 14 | 22 | 700 | عنوان بخش، `EmptyTitle`، `CardTitle` |
| `type-body` | 13 | 22 | 400 | متن محتوایی |
| `type-body-strong` | 13 | 22 | 700 | مقدار، نام، CTA |
| `type-caption` | 12 | 18 | 500 | توضیح و برچسب |
| `type-micro` | 11 | 16 | 600 | `StatusBadge`، برچسب ردیف، بنر آفلاین |

**کف خوانایی 11px است.** هیچ متن رابطی کوچک تر از `type-micro` نمی شود و `text-[9px]`/`text-[10px]` حذف شده اند. قاعده کامل، وزن ها و استثناهای مستند در `docs/UI_STANDARDS.md` §3 است؛ `npm run guard:ui` هر رگرسیون را می گیرد.

**مصرف واقعی امروز:** بیش از 580 ارجاع `type-*` در `src/**/*.tsx` (caption و body-strong بیشترین سهم را دارند؛ `type-title` مستقیم مصرف نمی شود و `page-title` همان اندازه/ارتفاع را از توکن می گیرد). تنها دو `text-[Npx]` باقی مانده استثنای `taekyar-mark` (15px و 12px) است؛ `text-sm` (14px) فقط روی کنترل های ورودی/trigger می ماند، نه متن محتوایی.

**تاریخچه:** جدول قدیمی این بخش («مقیاس تعریف نشده؛ 466 بار `text-[12px]`») وضعیت پیش از Phase 3 بود و دیگر معتبر نیست. اعداد ممیزی اولیه در `docs/archive/TYPOGRAPHY_AUDIT.md` به عنوان سابقه حفظ شده اند.

---

## 3. فاصله، شکل و ارتفاع

| مفهوم | منبع | وضعیت |
|---|---|---|
| فاصله | مقیاس پیش فرض Tailwind (`gap-2.5`, `py-3.5`) | یکدست؛ فقط 2 مقدار پیکسلی دستی (`2px`, `3px`) |
| شعاع کارت | `--ui-card-radius: calc(var(--radius) * 1.8)` | 67 ارجاع (61 پایه + 6 جهت دار) |
| شعاع کنترل | `--ui-control-radius` | 394 ارجاع (251 فرم پرانتزی + 143 فرم var) |
| شعاع دکمه | `--ui-button-radius` | در `button.tsx` تعریف می شود؛ بسیاری از دکمه های فرم ها هنوز `rounded-(--ui-control-radius)` را تحمیل می کنند (T5) |
| شعاع بج | `--ui-badge-radius` | 32 ارجاع (30 پایه + 2 جهت دار) |
| تب | `--ui-tab-radius` | 30 ارجاع؛ `ToggleGroup` segmented |
| شیت | `--ui-sheet-radius: calc(var(--radius) * 3)` | 6 ارجاع (همه `rounded-t-`) |
| داک شناور | `--dock-fab`, `--dock-action` + `fab-dock` | `globals.css:1268` |

`rounded-full` 115 بار استفاده شده که بیشترش درست است (آواتار، نقطه، نوار پیشرفت، دکمه شناور). `rounded-lg` فقط داخل `button.tsx` (چهار مورد در variantهای shadcn) و `rounded-[2px]` در چهار نقطه (`chart.tsx:186`، `chart.tsx:254`، `student-attendance-trend.tsx:67`، `student-metrics-panel.tsx:182`) دیده می شود. یعنی نظم شعاع در کد محصول خوب است.

نکته منفی: `pomegranate` مقدار `--ui-button-radius: calc(var(--radius) * 99)` دارد (pill)، اما دکمه هایی که در فرم ها `rounded-(--ui-control-radius)` را دستی تحمیل می کنند در آن پریست مستطیل می مانند (T5).

---

## 4. رنگ و کنتراست

نسبت های محاسبه شده با WCAG 2.1 (آستانه متن معمولی 4.5:1، متن بزرگ 3:1، گرافیک 3:1). اعداد از DOM واقعی و در همه ترکیب های پریست/اکسنت/حالت موجود در زمان اندازه گیری گرفته شده اند. **توجه تاریخی:** اندازه گیری اولیه در دوره پنج پریست (`saffron` و `editorial` هم فعال بودند) انجام شد؛ آن دو پریست حذف شده اند و امروز سه پریست graphite/glass/pomegranate وجود دارد. اعداد به عنوان سابقه حفظ می شوند و ترکیب های امروز زیرمجموعه همان اندازه گیری اند.

| ترکیب | نسبت | حکم |
|---|---|---|
| `--ink-1..4` روی canvas/surface | 6.6 تا 17.7 | قبول |
| `--ink-5` (`text-ink-muted`) روی canvas | 5.76 تا 6.95 (دارک) | قبول |
| `--ink-5` روی `--surface-2` در glass روشن | 4.50 | مرزی، بدون حاشیه |
| `--ink-6` (`text-ink-subtle`) روی `--surface-2` در دارک | 4.97 تا 5.88 | قبول (قبلا 4.36) |
| `--ink-6` روی `--surface-2` در روشن | 4.84 (glass) تا 6.73 | قبول |
| `--ink-7` (`text-ink-faint`) | 2.29 تا 2.76 | فقط تزئینی؛ تنها مصرف متنی: روزهای بدون کلاس تقویم حضور و غیاب که `aria-disabled` دارند (اجزای غیرفعال، مستثنا در WCAG 1.4.3) |
| `--ui-brand-ink` روی `--ui-brand-bg` (دکمه brand، pill سگمنت فعال، آیکون تب فعال، دکمه default، بج های تیک) | crimson 4.70، blue 5.17، orange 5.18، gold 5.02، emerald 5.48؛ hover ≥ 5.03 | قبول در هر 30 ترکیب |
| دکمه `default` و بج `default` لینک دار در hover (`--primary` + 6% مشکی) | 5.41 تا 6.27 | قبول (قبلا 3.54 تا 3.75) |
| `role-card-hero` (عنوان، زیرنویس، chevron) | 4.70 تا 7.68 | قبول (قبلا 2.15 تا 3.68) |
| بج شمارنده روی سفید (`coach-bell`، چیپ فیلتر) | 6.29 تا 7.68 | قبول (قبلا 2.15 تا 3.68) |
| چیپ شمارنده، pill فیلتر، روز انتخاب شده تقویم | 4.70 تا 5.48 | قبول (قبلا 2.15 تا 3.68) |
| تیک سواچ اکسنت (گرافیک) | crimson 3.66، orange 4.28، gold 3.98، emerald 4.53، blue 3.61 | قبول (قبلا 2.28 تا 3.67) |
| `text-success` روی soft در روشن | 5.93 تا 6.44 | قبول (قبلا 3.06) |
| `text-info` روی soft در روشن | 4.67 تا 5.03 | قبول (قبلا 3.30) |
| `text-warning` روی soft در روشن | 5.33 تا 5.79 | قبول (قبلا 3.89) |
| `text-danger` روی soft در روشن | 5.04 تا 5.45 | قبول (قبلا 3.81) |
| رنگ های وضعیت در دارک | 4.89 تا 7.88 | قبول |

**قاعده جوهر برند:** `--ui-brand-ink` در همه اکسنت ها سفید است و تنها جوهر مجاز روی `--ui-brand-bg` می ماند. crimson و blue پله 600/700 را نگه می دارند؛ orange، gold و emerald پله 700/800 می گیرند چون پله 600 این سه اکسنت با متن سفید به AA نمی رسد. `--ui-brand-from/to/deep` همین لنگرها را به گرادیان glass و pomegranate می دهند، `--ui-tab-active-bg` و `--ui-nav-active-bg` به `--ui-brand-bg` اشاره می کنند و `--primary-foreground` هم به `--ui-brand-ink` وصل است. هیچ سطح برندی جوهر جداگانه ندارد و هیچ برچسب ثابتی روی `--ak-500`/`--ak-600` جفت نمی شود.

**بدون مورد زیر AA:** hover دکمه `default` و بج لینک دار `default` به جای `bg-primary/80` از `color-mix(in oklab, var(--primary), black 6%)` استفاده می کنند؛ آلفا روی سطح روشن، سفید را زیر 4.5 می برد، اما تیره کردن در هر دو حالت نسبت را بالا می برد. چیپ های شمارنده (`absent-students-list.tsx`، `sessions-directory.tsx`، `fee-debtors-card.tsx`) و چیپ شمارش فیلترهای هنرجو هم به `--ui-brand-bg`/`--ui-brand-ink` یا `--ui-brand-deep` منتقل شدند. تنها مرز باقی مانده `--ink-5` روی `--surface-2` در glass روشن با 4.50 است.

منابع: `globals.css:246-267` (روشن)، `globals.css:555-574` (تاریک)، `globals.css:356-361` و `globals.css:740-754` (لنگرهای برند)، `globals.css:670-738` (اکسنت ها)، `globals.css:1108` (role-card-hero)، `button.tsx:11-13`، `badge.tsx:11`، `toggle.tsx:15`، `theme.ts` (رجیستری اکسنت/پریست)، `status-badge.tsx:8-11`.

---

## 5. سایه، حاشیه و شیشه

| توکن | نقش | پریست ها |
|---|---|---|
| `--card-shadow`, `--card-line` | کارت | گرافیت سایه نرم، glass و pomegranate سایه نرم و عمیق تر |
| `--field-shadow`, `--field-line` | فیلد | در پریست ها بازتنظیم می شود |
| `--ui-card-border-width`, `--ui-card-border` | حاشیه کارت | از توکن می آید؛ ۱px در هر سه پریست |
| `--glass`, `--ui-sheet-backdrop` | شیشه | glass شفاف و frosted، بقیه opaque |
| `--band-backdrop`, `--band-wash`, `--band-brush` | باند هدر | glass translucent |
| `--ui-brand-shadow` | دکمه اصلی | glass و pomegranate سایه نرم، graphite بدون سایه |
| `--ui-brand-ink`, `--ui-brand-hover` | جوهر و فیدبک hover روی سطح برند | سفید در همه اکسنت ها + `brightness(0.96)`؛ orange/gold/emerald پله 700/800 می گیرند |
| `--ui-brand-from`, `--ui-brand-to`, `--ui-brand-deep` | دو سر گرادیان برند | glass و pomegranate گرادیان، graphite تک پله |

قاعده خوانایی: `--page-bg` (`coach-sheet`) همیشه opaque است تا لبه پایین باند داخل اولین ردیف محتوا نشت نکند؛ به همین دلیل glass تصویر mesh ندارد (`--canvas-image: none`).

---

## 6. آیکون

- تنها کتابخانه: `lucide-react` (`package.json:21`). هیچ `<svg>` دستی در صفحه یا کامپوننت قابلیت نیست؛ خانواده برند در `src/components/shared/taekyar-mark.tsx` متمرکز است.
- 315 مورد `aria-hidden="true"` روی آیکون های تزئینی، 108 مورد `aria-label` روی کنترل ها. هیچ عنصر کلیک شدنی غیر semantic پیدا نشد (div/span با onClick: صفر).
- اندازه آیکون داخل دکمه با `data-icon="inline-start|inline-end"` مدیریت می شود، نه کلاس دستی.
- استثناهای اندازه دستی: `size-[22px]` در `dashboard-quick-grid.tsx:47` و چند `size-[18px]`.

---

## 7. شکاف ها

| # | شکاف | شواهد | شدت |
|---|---|---|---|
| T1 | مقیاس تایپوگرافی توکنی وجود نداشت؛ 466 بار `text-[12px]` | `src/**/*.tsx`، `globals.css:149-180` | رفع شد (Phase 3، P1-P7) |
| T2 | کنتراست دکمه brand به اکسنت وابسته بود | `button.tsx:12` + `globals.css:803-880` | رفع شد (فاز 2) |
| T3 | `text-success` و `text-info` روشن زیر 4.5:1 بودند | `status-badge.tsx:8-11`، `globals.css:171-175` | رفع شد (فاز 2) |
| T4 | `--ink-6` در دارک روی `--surface-2` = 4.36 بود | `globals.css:646-647`، 237 مصرف `text-ink-subtle` | رفع شد (فاز 2) |
| T5 | دکمه های فرم شعاع کنترل را تحمیل می کنند و pill پریست را می شکنند | `pomegranate` `--ui-button-radius`؛ `rounded-(--ui-control-radius)` روی `Button` | پایین (باقی مانده) |
| T6 | بج 12px در لیست هنرجویان به `text-[10px]` بازنویسی می شد | `students-list-item.tsx`، `student-quick-sheet.tsx` | رفع شد (P3/P7؛ بج اکنون `type-micro` 11/16/600) |
| T7 | فونت پیش بارگذاری نمی شود (`preload` ندارد) | `globals.css:7-52` | پایین (باقی مانده) |
| T8 | اندازه های 9px و 10px برای متن رابط | `students-filters-sheet.tsx`، `offline-banner.tsx` | رفع شد (P7؛ کف 11px) |

بدهی های باقی مانده (T5، T7 و موارد تعاملی) در `docs/UI_DEBT_BACKLOG.md` ثبت شده اند و اجرای آن ها خارج از Phase 3 است.

---

## 8. قواعد حکمرانی توکن

1. مقدار خام رنگ فقط در لایه primitive و فقط در `globals.css` مجاز است. 39 هگز خام در `ts/tsx` باقی مانده و همه در سه دسته مشروع اند: گرادیان کمربند در `taekyar-mark.tsx`، پالت رنگ کمربند در `coach-signup-form.tsx:25-31` و `coach-profile-form.tsx:39-42` (داده دامنه، نه طراحی)، و رشته های قالب `ui/chart.tsx`. تیک آبی تأیید هویت در ردیف هنرجو (`fill-sky-600`) رنگ پلتفرم است، نه سطح تم.
2. کامپوننت محصول هرگز `--primary`, `--ak-*`, `--border` را مستقیم ست نمی کند.
3. شکل از توکن می آید، نه `rounded-xl`. تنها استثناهای مجاز: `rounded-full` برای دایره واقعی و `rounded-[2px]` برای سواچ و لجند چارت.
4. کلاس رنگی تازه (`bg-blue-500`, `text-gray-900`) در کد محصول اضافه نمی شود؛ همه از `--color-*` عبور می کنند.
5. تغییر پریست نباید انتخاب اکسنت را پاک کند و بالعکس.
6. شناسه پریست (`graphite`/`glass`/`pomegranate`) در کامپوننت، شرط یا `switch` هاردکد نمی شود؛ فقط `DESIGN_PRESETS` و `DesignPresetId`.
7. `npm run guard:ui` قواعد 1، 3، 4 و 6 و همچنین اندازه/وزن تایپوگرافی را روی درخت فعلی بررسی می کند؛ استثناها در همان اسکریپت و `docs/UI_STANDARDS.md` §3.3 ثبت شده اند.

---

## 9. نقشه راه توکن (سابقه اجرا)

| فاز | کار | ریسک | وضعیت |
|---|---|---|---|
| 1 | افزودن `--text-*` و `--leading-*` به `@theme` و مهاجرت `12px`→`type-body`، `11px`→`type-micro` | کم | انجام شد (Phase 3، P1-P7) |
| 2 | اصلاح کنتراست دکمه brand: سفید در همه اکسنت ها و پله 700/800 برای اکسنت های روشن (`--ui-brand-ink` + `--ak-700/800`) | کم | انجام شد |
| 2 | تصحیح `--st-green`/`--st-sky` روشن یا استفاده از جوهر تیره تر در بج (پله های 700/800) | کم | انجام شد |
| 2 | یک پله دارک برای `--ink-6` یا استفاده از `--ink-5` روی `surface-2` (`#8a94a9` / `#96a0b4`) | کم | انجام شد |
| 2.2 | hover دکمه default با `color-mix` تیره می شود و چیپ های شمارنده به قرارداد برند رفتند | کم | انجام شد |
| 3 | حذف تحمیل `--ui-control-radius` از دکمه ها | کم | باقی مانده (T5، در بک لاگ) |
| 3 | `preload` فونت اصلی + `size-adjust` برای fallback | کم | باقی مانده (T7، در بک لاگ) |
| P9 | پله دسکتاپ (`@media (min-width: 1024px)`) | متوسط | متوقف؛ بدون تصمیم محصول اجرا نمی شود |
