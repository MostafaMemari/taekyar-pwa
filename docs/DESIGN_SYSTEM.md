# سیستم طراحی تک یار

سند مرجع توکن ها، تایپوگرافی، رنگ، شکل و سایه. این سند وضعیت واقعی کد را توصیف می کند، نه ایده آل را؛ هر شکاف در بخش «شکاف ها» با مسیر فایل و شدت آمده است.

مرجع اجرایی: `src/app/globals.css` (1535 خط، 755 اعلان متغیر CSS، 225 اعلان `--ui-*` با 55 نام مستقل)، `src/lib/theme.ts`، `src/lib/theme-store.ts`.
قواعد رفتاری پروژه در `AGENTS.md` است؛ این سند آن ها را بازنویسی نمی کند، فقط معماری توکن را مستند می کند.

---

## 1. لایه های توکن

| لایه | پیشوند | نمونه | محل تعریف | مصرف |
|---|---|---|---|---|
| Primitive | `--ak-*` | `--ak-500`, `--ak-600` | `globals.css:803+`، یک بلوک برای هر اکسنت | فقط داخل لایه semantic و `--ui-brand-*` |
| Primitive | `--ink-1..8` | `--ink-1`, `--ink-5` | `globals.css:163`, `.dark:637` | فقط از طریق `--color-ink-*` |
| Primitive | `--surface-1..4`, `--line-1..3` | `--surface-2` | `globals.css:155`, `.dark:629` | کارت، فیلد، جداکننده |
| Primitive | `--st-*` | `--st-green`, `--st-red-soft` | `globals.css:171` | `--color-success|warning|danger|info` |
| Semantic | `--color-*` | `--color-brand-500`, `--color-ink-body`, `--color-danger-soft` | `@theme inline`، `globals.css:71-135` | کلاس های Tailwind (`bg-brand-50`، `text-ink-subtle`) |
| Component | `--ui-*` | `--ui-card-radius`, `--ui-button-bg`, `--ui-shell-*` | `globals.css:225-300` و هر پریست | `Card`, `Button`, `Input`, `Badge`, `Sheet`, `coach-tabbar` |

قاعده: پریست هرگز `--primary` یا `--border` را عوض نمی کند؛ `--ink-8` را عوض می کند و `--border` از آن پیروی می کند، تا انتخاب اکسنت با تغییر پریست از بین نرود.

### تعداد و پوشش
- 5 پریست: `graphite` (بدون اتریبیوت، `:root`)، `glass`، `saffron`، `pomegranate`، `editorial`.
- هر پریست یک بلوک روشن (`[data-preset="..."]`) و یک بلوک تاریک (`.dark[data-preset="..."]`) دارد. `graphite` فقط `:root` + `.dark` است.
- اکسنت: 5 گزینه (`crimson`, `orange`, `gold`, `emerald`, `blue`) با 11 پله `--ak-50..950`.
- شعاع: 3 پله (`compact` 0.5rem، `default` 0.625rem، `round` 0.875rem) که به `--radius` نوشته می شود و همه `--ui-*-radius` از آن مشتق می شوند.

---

## 2. تایپوگرافی

| مورد | مقدار | محل |
|---|---|---|
| فونت پیش فرض | `Vazirmatn` | `--app-font`، `globals.css:150` |
| فونت جایگزین | `IRANYekan` | `public/fonts/iranyekan/`، `FONTS` در `theme.ts:49` |
| بارگذاری | `@font-face` با `font-display: swap` | `globals.css:7-52` |
| وزن ها | Regular / Medium / SemiBold / Bold / ExtraBold | فایل های `public/fonts/vazirmatn/` |
| مقیاس | **تعریف نشده**؛ Tailwind پیش فرض + `text-[Npx]` دستی | — |
| اعداد | `tabular-nums` در 50 نقطه | جدول ها و آمار |

توزیع اندازه های واقعی در `src/**/*.tsx`: `12px` ×466، `13px` ×71، `11px` ×58، `14px` ×24، `10px` ×16، `15px` ×12، `9px` ×2.

یعنی 12px عملا اندازه متن بدنه است، اما به شکل کلاس دلخواه نوشته می شود نه توکن. این بزرگترین شکاف تایپوگرافی است (بخش 7).

---

## 3. فاصله، شکل و ارتفاع

| مفهوم | منبع | وضعیت |
|---|---|---|
| فاصله | مقیاس پیش فرض Tailwind (`gap-2.5`, `py-3.5`) | یکدست؛ فقط 2 مقدار پیکسلی دستی (`2px`, `3px`) |
| شعاع کارت | `--ui-card-radius: calc(var(--radius) * 1.8)` | 31 مصرف توکنی |
| شعاع کنترل | `--ui-control-radius` | 143 مصرف توکنی (بیشترین) |
| شعاع دکمه | `--ui-button-radius` | مصرف کم؛ 153 دکمه شعاع کنترل را به زور می گذارند |
| شعاع بج | `--ui-badge-radius` | 19 مصرف |
| تب | `--ui-tab-radius` | `ToggleGroup` segmented |
| شیت | `--ui-sheet-radius: calc(var(--radius) * 3)` | پایین شیت |
| داک شناور | `--dock-fab`, `--dock-action` + `fab-dock` | `globals.css:1397` |

`rounded-full` 115 بار استفاده شده که بیشترش درست است (آواتار، نقطه، نوار پیشرفت، دکمه شناور). `rounded-lg` فقط داخل `button.tsx` (تولید shadcn) و `rounded-[2px]` فقط در لجند چارت (`chart.tsx:186`, `student-attendance-trend.tsx:67`) دیده می شود. یعنی نظم شعاع در کد محصول خوب است.

نکته منفی: `pomegranate` مقدار `--ui-button-radius: calc(var(--radius) * 99)` دارد (pill)، اما 153 دکمه در فرم ها `rounded-(--ui-control-radius)` را دستی تحمیل می کنند و در آن پریست مستطیل می مانند.

---

## 4. رنگ و کنتراست

نسبت های محاسبه شده با WCAG 2.1 (آستانه متن معمولی 4.5:1، متن بزرگ 3:1، گرافیک 3:1). اعداد پس از فاز 2.1، اندازه گیری شده از DOM واقعی (پنج پریست × پنج اکسنت × روشن/تاریک):

| ترکیب | نسبت | حکم |
|---|---|---|
| `--ink-1..4` روی canvas/surface | 6.6 تا 17.7 | قبول |
| `--ink-5` (`text-ink-muted`) روی canvas | 5.76 تا 6.95 (دارک) | قبول |
| `--ink-5` روی `--surface-2` در glass روشن | 4.50 | مرزی، بدون حاشیه |
| `--ink-6` (`text-ink-subtle`) روی `--surface-2` در دارک | 4.97 تا 5.88 | قبول (قبلا 4.36) |
| `--ink-6` روی `--surface-2` در روشن | 4.61 (editorial) تا 6.73 | قبول، مرزی در editorial |
| `--ink-7` (`text-ink-faint`) | 2.29 تا 2.76 | فقط تزئینی؛ 0 مصرف متنی (درست) |
| `--ui-brand-ink` روی `--ui-brand-bg` (دکمه brand، pill سگمنت فعال، آیکون تب فعال، دکمه default، بج های تیک) | crimson 4.70، blue 5.17، orange 5.18، gold 5.02، emerald 5.48؛ editorial 6.29 تا 7.68؛ hover ≥ 5.03 | قبول در هر 50 ترکیب |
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

**قاعده جوهر برند:** `--ui-brand-ink` در همه اکسنت ها سفید است و تنها جوهر مجاز روی `--ui-brand-bg` می ماند. crimson و blue پله 600/700 را نگه می دارند؛ orange، gold و emerald پله 700/800 می گیرند چون پله 600 این سه اکسنت با متن سفید به AA نمی رسد. `--ui-brand-from/to/deep` همین لنگرها را به گرادیان glass و pomegranate و سطح editorial می دهند، `--ui-tab-active-bg` و `--ui-nav-active-bg` به `--ui-brand-bg` اشاره می کنند و `--primary-foreground` هم به `--ui-brand-ink` وصل است. هیچ سطح برندی جوهر جداگانه ندارد و هیچ برچسب ثابتی روی `--ak-500`/`--ak-600` جفت نمی شود.

**بدون مورد زیر AA:** hover دکمه `default` و بج لینک دار `default` به جای `bg-primary/80` از `color-mix(in oklab, var(--primary), black 6%)` استفاده می کنند؛ آلفا روی سطح روشن، سفید را زیر 4.5 می برد، اما تیره کردن در هر دو حالت نسبت را بالا می برد. چیپ های شمارنده (`absent-students-list.tsx`، `sessions-directory.tsx`، `fee-debtors-card.tsx`) و چیپ شمارش فیلترهای هنرجو هم به `--ui-brand-bg`/`--ui-brand-ink` یا `--ui-brand-deep` منتقل شدند. تنها مرز باقی مانده `--ink-5` روی `--surface-2` در glass روشن با 4.50 است.

منابع: `globals.css:171-179` (روشن)، `globals.css:642-655` (تاریک)، `globals.css:259-264` و `globals.css:873-880` (جوهر و لنگرهای برند)، `globals.css:803-880` (اکسنت ها)، `globals.css:1236-1255` (role-card-hero)، `button.tsx:11-13`، `badge.tsx:11`، `toggle.tsx:15`، `theme.ts:11-17`، `status-badge.tsx:8-11`.

---

## 5. سایه، حاشیه و شیشه

| توکن | نقش | پریست ها |
|---|---|---|
| `--card-shadow`, `--card-line` | کارت | گرافیت سایه نرم، editorial کاغذی، saffron سایه سخت `4px 4px` |
| `--field-shadow`, `--field-line` | فیلد | در پریست ها بازتنظیم می شود |
| `--ui-card-border-width`, `--ui-card-border` | حاشیه کارت | saffron و editorial ضخیم تر |
| `--glass`, `--ui-sheet-backdrop` | شیشه | glass شفاف و frosted، بقیه opaque |
| `--band-backdrop`, `--band-wash`, `--band-brush` | باند هدر | glass translucent |
| `--ui-brand-shadow` | دکمه اصلی | saffron سایه سخت، بقیه نرم یا none |
| `--ui-brand-ink`, `--ui-brand-hover` | جوهر و فیدبک hover روی سطح برند | سفید در همه اکسنت ها + `brightness(0.96)`؛ orange/gold/emerald پله 700/800 می گیرند |
| `--ui-brand-from`, `--ui-brand-to`, `--ui-brand-deep` | دو سر گرادیان برند | glass و pomegranate گرادیان، graphite و saffron تک پله، editorial تیره تر |

قاعده خوانایی: `--page-bg` (`coach-sheet`) همیشه opaque است تا لبه پایین باند داخل اولین ردیف محتوا نشت نکند؛ به همین دلیل glass تصویر mesh ندارد (`--canvas-image: none`).

---

## 6. آیکون

- تنها کتابخانه: `lucide-react` (`package.json:21`). هیچ `<svg>` دستی در صفحه یا کامپوننت قابلیت نیست؛ خانواده برند در `src/components/shared/taekyar-mark.tsx` متمرکز است.
- 327 مورد `aria-hidden="true"` روی آیکون های تزئینی، 76 مورد `aria-label` روی کنترل ها. هیچ عنصر کلیک شدنی غیر semantic پیدا نشد (div/span با onClick: صفر).
- اندازه آیکون داخل دکمه با `data-icon="inline-start|inline-end"` مدیریت می شود، نه کلاس دستی.
- استثناهای اندازه دستی: `size-[22px]` در `dashboard-quick-grid.tsx:47` و چند `size-[18px]`.

---

## 7. شکاف ها

| # | شکاف | شواهد | شدت |
|---|---|---|---|
| T1 | مقیاس تایپوگرافی توکنی وجود ندارد؛ 466 بار `text-[12px]` | `src/**/*.tsx`، `globals.css:71-135` (هیچ `--text-*`) | متوسط |
| T2 | کنتراست دکمه brand به اکسنت وابسته بود | `button.tsx:12` + `globals.css:803-880` | رفع شد (فاز 2) |
| T3 | `text-success` و `text-info` روشن زیر 4.5:1 بودند | `status-badge.tsx:8-11`، `globals.css:171-175` | رفع شد (فاز 2) |
| T4 | `--ink-6` در دارک روی `--surface-2` = 4.36 بود | `globals.css:646-647`، 237 مصرف `text-ink-subtle` | رفع شد (فاز 2) |
| T5 | 153 دکمه شعاع کنترل را تحمیل می کنند و pill پریست را می شکنند | `pomegranate` `--ui-button-radius` | پایین |
| T6 | بج 12px در لیست هنرجویان به `text-[10px]` بازنویسی می شود | `students-list-item.tsx:72-81`, `student-quick-sheet.tsx:228+` | پایین |
| T7 | فونت پیش بارگذاری نمی شود (`preload` ندارد) | `globals.css:7-52` | پایین |
| T8 | اندازه های 9px و 10px برای متن رابط | `students-filters-sheet.tsx:133`, `offline-banner.tsx:12` | متوسط |

---

## 8. قواعد حکمرانی توکن

1. مقدار خام رنگ فقط در لایه primitive و فقط در `globals.css` مجاز است. 75 هگز خام در `ts/tsx` وجود دارد که تقریبا همه در دو دسته مشروع است: گرادیان کمربند در `taekyar-mark.tsx` و پالت رنگ کمربند در `coach-signup-form.tsx:25-31` و `coach-profile-form.tsx:39-42` (داده دامنه، نه طراحی).
2. کامپوننت محصول هرگز `--primary`, `--ak-*`, `--border` را مستقیم ست نمی کند.
3. شکل از توکن می آید، نه `rounded-xl`. تنها استثناهای مجاز: `rounded-full` برای دایره واقعی و `rounded-[2px]` برای سواچ چارت.
4. کلاس رنگی تازه (`bg-blue-500`, `text-gray-900`) در کد محصول اضافه نمی شود؛ همه از `--color-*` عبور می کنند.
5. تغییر پریست نباید انتخاب اکسنت را پاک کند و بالعکس.

---

## 9. نقشه راه توکن (پس از تایید)

| فاز | کار | ریسک | اثر |
|---|---|---|---|
| 1 | افزودن `--text-*` و `--leading-*` به `@theme` و مهاجرت تدریجی پرتکرارترین ها (`12px`→`text-body`, `11px`→`text-caption`) | کم | حذف 400+ کلاس دلخواه، یکدستی |
| 2 | اصلاح کنتراست دکمه brand: سفید در همه اکسنت ها و پله 700/800 برای اکسنت های روشن (انجام شد: `--ui-brand-ink` + `--ak-700/800`) | کم | عبور AA در همه اکسنت ها |
| 2 | تصحیح `--st-green`/`--st-sky` روشن یا استفاده از جوهر تیره تر در بج (انجام شد: پله های 700/800) | کم | عبور AA برای بج وضعیت |
| 2 | یک پله دارک برای `--ink-6` یا استفاده از `--ink-5` روی `surface-2` (انجام شد: `#8a94a9` / `#96a0b4`) | کم | رفع 4.36 |
| 2.2 | hover دکمه default با `color-mix` تیره می شود و چیپ های شمارنده به قرارداد برند رفتند (انجام شد) | کم | رفع آخرین موارد زیر 4.5 |
| 3 | حذف تحمیل `--ui-control-radius` از دکمه ها | کم | pill پریست سالم |
| 3 | `preload` فونت اصلی + `size-adjust` برای fallback | کم | کاهش FOUT/CLS |
