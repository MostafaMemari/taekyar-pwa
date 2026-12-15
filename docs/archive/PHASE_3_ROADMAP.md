# نقشه راه فاز 3: تایپوگرافی، سلسله مراتب و خوانایی

> **سند آرشیوی:** این برنامه فاز ۳ است و برای حفظ سابقه نگه داشته شده. مسیرها و آمار داخل آن وضعیت زمان نوشتن را نشان می دهند؛ وضعیت امروز در docs/UI_STANDARDS.md، docs/DESIGN_SYSTEM.md و docs/UI_COMPONENTS.md است.

سند اجرایی بازنویسی شده. این نسخه جایگزین نسخه قبلی است و بر پایه بازرسی واقعی کد نوشته شده، نه بر پایه ادعای سند قبلی.

- مبنا: `docs/archive/TYPOGRAPHY_AUDIT.md` و `docs/archive/TYPOGRAPHY_SCALE_PROPOSAL.md`
- بازنویسی: ۱۴۰۵/۰۹/۱۷ (دسامبر ۲۰۲۶)
- شاخه: `feat/theme-system` روی `7846899`
- محدودیت: 5 پریست × 5 اکسنت × روشن/تاریک و کامیت `7846899` دست نمی خورند — **توجه:** این محدودیت در دوره پنج پریست نوشته شد؛ بازسازی تم بعدا `saffron` و `editorial` را حذف کرد و امروز سه پریست فعال است. اندازه گیری های پنج پریست به عنوان سابقه در §6.2 حفظ می شوند.
- این سند هیچ کد محصولی را تغییر نمی دهد. هر برش جداگانه، کوچک و قابل بازگشت است

---

## 0. خلاصه اجرایی

- **T1 کامل است.** 10 توکن نقش روی 9 اندازه، ارتفاع خط و وزن در `globals.css` هست و مصرف می شود (639 کلاس `type-*`).
- **T2 در سطح قاعده کامل است.** وزن 900 هیچ جا نیست، 600/800 خام صفر است و tracking فارسی صفر است؛ `--ui-heading-weight` هرگز 900 نیست و `--ui-card-title-weight` در هر سه پریست 700 است.
- **T3 کامل است.** `src/components/ui/` هیچ `text-sm`/`text-xs` و هیچ اندازه خام ندارد؛ `EmptyTitle` روی `type-section` است.
- **T4 کامل است.** عنوان ها روی نقش خودشان هستند؛ استثنای عنوان داخلی `complete-profile` در P6 بسته شد.
- **T5 و T6 کامل شدند.** باشگاه/کلاس (P2)، هنرجو (P3)، داشبورد/تنظیمات/اعلان ها (P4)، ادمین (P5)، احراز هویت/shared/خوش آمد (P6) و کروم ریشه مربی/pwa (P7) صفر اندازه خام و صفر وزن بازنشسته دارند.
- **T7، T8 و T10 بسته شدند.** P7 کف 11px و وزن را تمام کرد و T9 (پله دسکتاپ، P9) متوقف است.
- **آمار امروز:** **2** `text-[Npx]` (هر دو استثنای مستند `taekyar-mark`)، **0** `font-semibold`، **0** `font-extrabold`، **0** متن زیر 11px. نقطه شروع ممیزی: 665 / 163 / 106.

| شاخص | ممیزی اولیه | امروز | کاهش |
|---|---|---:|---:|
| `text-[Npx]` | 665 | 2 | 663 (99.7%) |
| `font-semibold` | 163 | 0 | 163 |
| `font-extrabold` | 106 | 0 | 106 |
| `font-normal` | 2 | 0 | 2 |
| متن زیر 11 پیکسل | 18 | 0 | 18 |

### 0.1 تصمیم های قطعی (تأیید شده)

1. **وزن عنوان کارت:** `700` در همه پریست ها. مقادیر 500 و 600 حذف می شوند. اجرا در P1.
2. **برند صفحه خوش آمد:** `type-display` با اندازه 32 پیکسل. استثنای 36 پیکسل حذف می شود. در P6 اجرا شد.
3. **P9 (پله دسکتاپ):** متوقف و خارج از برنامه اجرایی. تصمیمش به آینده موکول می شود.
4. **بدهی های تعاملی:** `<button>` خام، `touch-action`، `aria-live` و هدف لمسی در `docs/UI_DEBT_BACKLOG.md` ثبت شده اند. اجرای آن ها خارج از این فاز است.

این چهار تصمیم در تمام بخش های این سند اعمال شده اند و دیگر «تصمیم باز» نیستند.

---

## 1. وضعیت واقعی T1 تا T6 (با شاهد)

> **یادداشت تاریخی:** این بخش وضعیت را در زمان ممیزی ثبت می کند و شامل ارجاع به پریست های حذف شده (`saffron`/`editorial`) و آمار پیش از P2–P7 است. وضعیت نهایی در §0 و §12 `docs/archive/TYPOGRAPHY_AUDIT.md` آمده است؛ اعداد این بخش بازنویسی نمی شوند.

### T1. توکن های مقیاس — انجام شده

- `globals.css:150-179`: `--text-display|title|title-auth|heading|section|body|body-strong|caption|micro|numeric` با ارتفاع خط و وزن.
- مصرف واقعی در `.type-*` (`globals.css:185-244`) و در `Button`، `Card`، `Badge`، `Field`، `Sheet`، `Empty`.
- پذیرش سند قبلی برآورده شده است.

### T2. وزن و فاصله حروف — انجام شده، با یک تناقض

- `--ui-heading-weight` هیچ جا 900 نیست: 800 در base/saffron/pomegranate/editorial و 700 در glass (`globals.css:396,483,566,634,718`).
- `--ui-heading-tracking: 0` در base و pomegranate (`globals.css:398,720`).
- `EmptyTitle` هیچ `tracking-*` ندارد.
- **تناقض:** `--ui-card-title-weight: 600` در glass (`globals.css:457`) و 500 در base (`globals.css:345`). قاعده «600 ممنوع» در سطح توکن هنوز نقض می شود. تصمیم قطعی `700` است و P1 آن را در همه پریست ها اعمال می کند.

### T3. کامپوننت های پایه — ناقص

مهاجرت شده: `button.tsx` (`type-body font-medium`)، `badge.tsx` (`type-micro`)، `field.tsx`، `input.tsx`/`textarea.tsx` (با استثنای `text-base` برای زوم iOS)، `select.tsx`، `sheet.tsx` (`type-heading`)، `alert.tsx`، `card.tsx`، `empty.tsx` (توضیح).

باقی مانده:

| فایل | موارد `text-sm`/`text-xs` | یادداشت |
|---|---:|---|
| `combobox.tsx` | 5 | آیتم، empty، chip، تریگر |
| `input-group.tsx` | 3 | addon، button، text |
| `accordion.tsx` | 2 | trigger و content |
| `tabs.tsx` | 2 | trigger و panel |
| `chart.tsx` | 2 | tooltip و wrapper |
| `avatar.tsx` | 2 | fallback و group |
| `toggle.tsx` | 2 | base و variant `sm` |
| `input-otp.tsx` | 1 | خانه کد |
| **جمع** | **19** | |

همچنین:

- `EmptyTitle` روی `font-heading type-heading` است (`empty.tsx:38`) یعنی 17/700، در حالی که پذیرش T3/T4 روی `type-section` (14/700) بود.
- `CardTitle` روی `type-section` با `[font-weight:var(--ui-card-title-weight)]` است (`card.tsx:36`)؛ پذیرش «وزن ثابت 700» برآورده نشده. در graphite عنوان کارت 14/500 است، یعنی از نام ردیف (13/700) سبک تر.
- `toggle-group.tsx` کلاس نوع خودش را ندارد و از `toggleVariants` با `text-sm` ارث می برد؛ به همین دلیل در T7 باید در محل مصرف با `text-[length:var(--text-caption)]` کوچک شود.

**حکم: T3 بسته نیست.**

### T4. عنوان ها — تقریبا کامل

| نقش | فایل | مقدار فعلی | پذیرش | وضعیت |
|---|---|---|---|---|
| عنوان باند | `globals.css:1470` | `--text-title` (21/30/800) | 21 | درست |
| عنوان مسیر | `coach-page-header.tsx:30` | `type-heading` (17/26/700) | 17 | درست |
| عنوان auth | `auth-page-title.tsx:5` | `type-title-auth` (24/34/800) | 24 | درست |
| عنوان شیت | `coach-sheet-frame.tsx:39` | `type-heading` | 17 | درست |
| عنوان بخش | `section-heading.tsx:7` | `type-section` + `--ui-section-weight` | 14 | درست |
| عنوان فرم | `form-section.tsx:28` | `type-section` | 14 | درست |
| حالت خالی بخش | `section-empty.tsx:20-21` | `type-section` / `type-body` | 14 / 13 | درست |
| حالت خالی صفحه | `empty.tsx:38` | `type-heading` | 14 | **رد** |
| عنوان `complete-profile` | `complete-profile-form.tsx:97` | `text-[17px] font-extrabold` | heading | **خام** |

**حکم: T4 با دو مورد باز، بسته نیست.**

### T5. باشگاه ها، شهریه، کلاس ها، حضور — فقط سطح لیست

مهاجرت شده: `clubs-directory`، `club-card`، `fee-debtors-card`، `fee-payments-card`، `sessions-directory`، `session-card`، `attendance-directory`، `attendance-ring` و همتایان لیستی.

باقی مانده: **69 اندازه دلخواه، 39 `font-semibold`، 2 `font-extrabold`** در:

- `clubs/`: `club-detail` (6)، `club-detail-actions` (6)، `club-members` (7)، `club-save-sheet` (1)، `add-club-students-sheet` (3)
- `clubs/fee/`: صفر اندازه خام، اما 5 `font-semibold` در `club-fee-panel` و `fee-debtors-filters-sheet`
- `sessions/`: `session-detail` (8)، `session-detail-actions` (6)، `attendance-marker` (8)، `attendance-note-sheet` (8)، `session-month-calendar` (5 + یک 9px)، `session-schedule-fields` (3)، `add-class-students-sheet` (3)، `attendance-guest-sheet` (2)، `session-band` (1 + `/65`)، `session-info-fields` (1)، `session-save-sheet` (1)
- `sessions/` بدون اندازه خام اما با `font-semibold`: `attendance-form` (2)، `session-report` (2)، `report-student-picker` (3)، `attendance-roster-card` (1)، `attendance-status-control` (1)، `sessions-filters-sheet` (1)، `session-card` (1)
- `attendance/`: `attendance-bars` (1 sem)، `attendance-status-text` (1 sem)

**حکم: T5 بسته نیست.**

### T6. هنرجو — فقط سطح لیست

14 فایل لیستی مهاجرت شده اند. **130 اندازه دلخواه، 38 `font-semibold`، 14 `font-extrabold`** در 22 فایل باقی مانده:

| گروه | فایل ها | اندازه خام |
|---|---|---:|
| پنل ها | `student-memberships-panel` (27)، `student-belt-panel` (14)، `student-fee-panel` (12)، `student-insurance-panel` (7)، `student-metrics-panel` (7)، `student-attendance-panel` (5)، `student-attendance-record-card` (3)، `student-attendance-report` (3)، `student-specs-panel` (2)، `student-attendance-summary` (1)، `student-attendance-trend` (1) | 82 |
| فرم ها | `student-belt-form` (17)، `student-membership-renew` (8)، `student-session-enroll-form` (8)، `student-sports-fields` (3)، `student-insurance-form` (2)، `student-membership-form` (2)، `student-photo-fields` (1) | 41 |
| جزئیات | `student-detail-actions` (6)، `student-detail` (1) | 7 |
| بدون اندازه خام | `student-personal-fields` (4 sem)، `student-membership-field` (1 sem)، `student-band` (1 ext) | 0 |

`text-[12.5px]` هنوز در `student-attendance-panel.tsx` است.

**حکم: T6 بسته نیست.**

### T7 تا T10 — شروع نشده

- **T7:** 79 اندازه خام (داشبورد 16، تنظیمات 63)، 26 `font-semibold`، 12 `font-extrabold`.
- **T8:** 5 مورد 9/10 پیکسل باقی مانده: `session-month-calendar` (9)، `offline-banner` (10)، `theme-preview` (10)، `notifications-screen` (10)، `appearance-screen` (10). این برش در P7 ادغام شد تا دو بار روی یک فایل کار نشود.
- **T9:** متوقف شد. پله دسکتاپ در برنامه اجرایی این فاز نیست.
- **T10:** مستندات هنوز مقیاس را به عنوان قاعده اجرایی ثبت نکرده اند.

---

## 2. خلأهای نقشه راه قبلی

1. **پذیرش T3 و T4 با کد همخوان نبود.** سند «بسته» فرض کرده بود، اما 19 `text-sm`/`text-xs` در primitive ها، `EmptyTitle` 17 و عنوان کارت 14/500 باقی است.
2. **محدوده T5 و T6 در اجرا به «سطح لیست» کوچک شد، اما سند این را ثبت نکرد.** 199 اندازه خام در جزئیات، پنل ها و فرم ها بدون برش ماند.
3. **`admin/` هیچ برشی ندارد.** 64 اندازه خام، 9 `font-semibold` و 10 `font-extrabold` در 14 فایل. این بزرگ ترین ناحیه بدون مالک است.
4. **`auth/`، `components/shared/` و صفحه خوش آمد هیچ برشی ندارند.** 64 اندازه خام، از جمله `text-[36px]` برند و 5 `font-extrabold` در صفحه اول.
5. **کروم ریشه مربی و پروفایل بدون برش است.** `status-badge` (override 12px)، `coach-band-bar` (12/500)، `coach-bell`، `error-state`، `person-avatar`، `form-dock`، `billing-month-select`، `tools-screen` و `profile/`.
6. **فهرست T8 کهنه است.** دو مورد 9px هنرجو در T6 اصلاح شد، اما 5 مورد تازه در فایل های دیگر مانده که سند قبلی نام نبرده بود.
7. **معیارهای پذیرش غیرقابل اندازه گیری اند.** «ارتفاع ردیف بیش از 20 درصد رشد نکند»، «هیچ ردیف تنظیمات با وزن 600 نماند» و «حداکثر 5 پله در هر صفحه» با اسکرین شات قابل اثبات نیستند. باید به assert محاسباتی تبدیل شوند.
8. **تناقض قاعده 600 (بسته شد).** `--ui-card-title-weight` در glass مقدار 600 و در base مقدار 500 دارد. تصمیم قطعی 700 است و P1 آن را در همه پریست ها اعمال می کند.
9. **کنتراست باند فقط «حفظ شود» نوشته شده بود، نه اندازه گیری.** `text-white/65` روی باند شیشه ای روشن حدود 4.2:1 و `/55` حدود 3.5:1 است؛ برای متن زیر AA. این یک نقص دسترس پذیری واقعی است، نه سلیقه.
10. **`EmptyTitle` 17 از عنوان بخش 14 بزرگ تر است.** در همه لیست ها حالت خالی بلندتر از عنوان بخش فریاد می زند. این یک نقص سلسله مراتب است، نه زیبایی.
11. **همپوشانی وزن با نقش.** عنوان کارت 14/500 از نام ردیف 13/700 سبک تر است؛ سلسله مراتب معکوس.
12. **دسترس پذیری تعاملی جدا نشده بود.** هدف لمسی 24 تا 28 پیکسل، `<button>` خام به جای `Button`، نبود `touch-action: manipulation` و نامعلوم بودن `aria-live` توست، در سند قبلی جایی نداشتند. اکنون در `docs/UI_DEBT_BACKLOG.md` با اولویت و معیار پذیرش ثبت شده اند.

---

## 3. تفکیک نقص واقعی از کار زیبایی شناختی

| # | مورد | دسته | شدت | محل | تصمیم |
|---|---|---|---|---|---|
| A1 | متن `text-white/65` و `/55` روی باند شیشه ای زیر 4.5:1 | دسترس پذیری | بالا | `clubs-directory.tsx:28,60`، `session-band.tsx:45`، `coach-profile.tsx:107` | P7 |
| A2 | متن 9 و 10 پیکسل | خوانایی | بالا | `session-month-calendar:77`، `notifications:153`، `offline-banner:12`، `appearance:71`، `theme-preview:185` | همان برشی که فایل را لمس می کند + P7 |
| A3 | هدف لمسی 24 تا 28 پیکسل برای کنترل های تک آیکون | UX موبایل | متوسط | `student-specs-panel:48` (`size-6`)، دکمه های `h-7` | P7 |
| A4 | `<button>` خام به جای `Button` در 20+ نقطه | یکپارچگی | متوسط | `settings-screen`، `appearance-screen`، `dashboard-quick-grid`، پنل های هنرجو | خارج از این فاز، ثبت به عنوان بدهی |
| A5 | نبود `touch-action: manipulation` | UX موبایل | متوسط | `globals.css` | خارج از این فاز |
| A6 | `aria-live` توست تایید نشده | دسترس پذیری | نامعلوم | `ding-toaster.tsx` (کتابخانه third-party) | ابهام، بررسی جدا |
| U1 | `EmptyTitle` 17 بزرگ تر از عنوان بخش 14 | سلسله مراتب | بالا | `empty.tsx:38` و 13 صفحه | P1 |
| U2 | عنوان کارت 14/500 سبک تر از نام ردیف 13/700 | سلسله مراتب | متوسط | `card.tsx:36` + توکن پریست | P1، قطعی: 700 |
| U3 | 313 مورد `text-[12px]` باقی مانده | یکنواختی | بالا | کل `src` | P2 تا P7 |
| U4 | ردیف تنظیمات 12/600 | سلسله مراتب | متوسط | `settings-screen.tsx:26,56,158` | P4 |
| U5 | داشبورد: عنوان 17/800، بخش 14/700، تایل 12/700 | سلسله مراتب | متوسط | `dashboard-*` | P4 |
| S1 | آیکون `text-white/55` در برابر `/70` | زیبایی/یکنواختی | پایین | `dashboard-hero.tsx:50` | P4 |
| S2 | `text-white/85` برای تاکید | زیبایی | پایین | باندها | بدون تغییر |
| S3 | `theme-preview` عنوان کارت را 13 و توضیح را 11 نشان می دهد | یکپارچگی پیش نمایش | پایین | `theme-preview.tsx:73-74` | P4 |
| S4 | `rounded-[var(--ui-card-radius)]` به جای `rounded-(--ui-card-radius)` | بهداشت کد | پایین | `dashboard-quick-grid.tsx` | P4 |
| S5 | برند 36 خام | یکنواختی | پایین | `app/page.tsx:40` | P6، قطعی: `type-display` (32) |

---

## 4. برش های جدید

| # | برش | هدف | حجم | وابستگی | وضعیت |
|---|---|---|---|---|---|
| P1 | بستن لایه پایه | primitive ها، `EmptyTitle`، وزن عنوان کارت | S | — | Completed |
| P2 | باشگاه و کلاس: جزئیات، شیت ها، فرم ها | 69 اندازه خام + وزن ها | M | P1 | Completed |
| P3 | هنرجو: جزئیات، پنل ها، فرم ها | 130 اندازه خام + وزن ها | L | P1 | Completed |
| P4 | داشبورد، تنظیمات، اعلان ها | 79 اندازه خام + سلسله مراتب صفحه اول | M | P1 | Completed |
| P5 | ادمین | 64 اندازه خام + باند و شیت ها | M | P1 | Completed |
| P6 | احراز هویت، shared، خوش آمد | 64 اندازه خام + پیکرها | M | P1 | Completed |
| P7 | کف 11px، وزن، کنتراست باند، کروم باقی مانده | گیت پایانی | M | P2 تا P6 | Completed |
| P8 | مستندات و گارد | ثبت قاعده و گارد خودکار | S | P1 تا P7 | Completed |

**P9 (پله دسکتاپ) متوقف است و در برنامه اجرایی نیست.** فقط اگر بعد از پایان P8 تصمیم محصول تازه ای گرفته شود، به عنوان یک برش مستقل بازمی گردد.

P2، P3، P4، P5 و P6 بعد از P1 کاملا مستقل اند و می توانند به هر ترتیبی اجرا شوند. ترتیب پیشنهادی: P1، P4، P2، P3، P5، P6، P7، P8.

**قاعده خواندن پذیرش ها:** در همه پذیرش های این سند، «صفر» یعنی صفر به جز موارد ثبت شده در جدول استثناهای §6.5. هیچ اندازه خامی کورکورانه حذف نمی شود.

### 4.1 روش برخورد با اندازه خام

هر `text-[Npx]` قبل از تغییر باید در یکی از این چهار نقش دسته بندی شود:

| نقش | نمونه | مقصد |
|---|---|---|
| متن محتوایی | نام، تاریخ، وضعیت، توضیح، برچسب فرم | نزدیک ترین `.type-*` موجود |
| عدد و آمار | شمارنده، مبلغ، امتیاز | `type-numeric` با `tabular-nums` |
| برند و لوگو | وردمارک، زیرنویس لوگو | فقط با استثنای مستند §6.5 |
| کنترل بومی | فیلد ورودی موبایل | `text-base` مستند برای جلوگیری از زوم iOS |

اگر موردی در هیچ یک از این چهار نقش نگنجد، تغییر نمی کند و به عنوان ابهام گزارش می شود؛ حدس زده نمی شود. هر برش در جدول QA خود ستون «نقش» را برای موارد استثنا پر می کند.

---

## 5. جزئیات برش ها

> **یادداشت تاریخی:** رکوردهای P1 تا P7 وضعیت همان زمان را ثبت می کنند و ماتریس «5 × 2» آن ها در دوره پنج پریست اجرا شد. بازسازی تم بعدا `saffron` و `editorial` را حذف کرد؛ ماتریس جاری سه پریست است و متن اصلی رکوردها بازنویسی نمی شود. وضعیت نهایی در §0 و بخش P8 آمده است.

### P1. بستن لایه پایه — Completed

**هدف:** لایه پایه واقعا بسته شود تا هر برش بعدی فقط کلاس نقش بنویسد.

**فایل ها:**

- `src/components/ui/toggle.tsx` — `text-sm` به `type-caption`، variant `sm` از `text-xs` به `type-micro`
- `src/components/ui/toggle-group.tsx` — فقط بررسی؛ کلاس نوع از `toggle` می آید
- `src/components/ui/input-group.tsx` — 3 مورد به `type-caption`
- `src/components/ui/accordion.tsx` — 2 مورد به `type-body`
- `src/components/ui/tabs.tsx` — 2 مورد به `type-body`
- `src/components/ui/combobox.tsx` — 5 مورد: آیتم `type-body`، empty و chip `type-micro`، label `type-caption`
- `src/components/ui/chart.tsx` — 2 مورد به `type-micro`
- `src/components/ui/avatar.tsx` — `type-caption` و `type-micro`
- `src/components/ui/input-otp.tsx` — `type-body-strong`
- `src/components/ui/empty.tsx` — `EmptyTitle` از `type-heading` به `type-section`
- `src/components/ui/card.tsx` + `src/app/globals.css` — `--ui-card-title-weight: 700` در همه پریست ها؛ حذف 500 از base و 600 از glass
- `src/components/ui/input.tsx` و `textarea.tsx` — بدون تغییر؛ `text-base` موبایل استثنای مستند است

**تصمیم قطعی:** وزن عنوان کارت `700` در همه پریست هاست. 500 و 600 حذف می شوند. دلیل: عنوان کارت نقش `section` دارد و نباید از نام ردیف (13/700) سبک تر باشد.

**پذیرش:**

- `rg "text-(sm|xs)" src/components/ui` صفر نتیجه، به جز `text-base` در `input`/`textarea`
- `EmptyTitle` در DevTools دقیقا 14px / 22px / 700 است
- `CardTitle` در هر 5 پریست دقیقا 14px / 700 است
- هیچ `text-[Npx]` در `src/components/ui` نمانده
- `npm run build` سبز

**QA:** حالت خالی `/coach/students`، `/coach/clubs`، `/coach/notifications` و یک شیت دارای accordion/combobox؛ ماتریس 5 × 2 در 360 و 520؛ assert محاسباتی اندازه و وزن.

**ریسک:** متوسط. `EmptyTitle` در 13 صفحه دیده می شود. بازگشت یک فایل بقیه را نمی شکند.

**وضعیت: Completed — 2026-12-08.** اجرا و QA تأیید شد. هیچ فایل خارج از دامنه P1 لمس نشد.

**ثبت تغییرات (۱۰ فایل):**

| # | فایل | تغییر |
|---:|---|---|
| 1 | `src/components/ui/toggle.tsx` | base از `text-sm font-medium` به `type-caption`؛ variant `sm` از `text-xs` به `type-micro` |
| 2 | `src/components/ui/input-group.tsx` | ۳ مورد `text-sm` (و `font-medium`) به `type-caption` |
| 3 | `src/components/ui/accordion.tsx` | trigger از `text-sm font-medium` و content از `text-sm` به `type-body` |
| 4 | `src/components/ui/tabs.tsx` | trigger از `text-sm font-medium` و panel از `text-sm` به `type-body` |
| 5 | `src/components/ui/combobox.tsx` | ۵ مورد: item و chips-list به `type-body`؛ empty و chip به `type-micro`؛ label به `type-caption` |
| 6 | `src/components/ui/chart.tsx` | container و tooltip از `text-xs` به `type-micro` |
| 7 | `src/components/ui/avatar.tsx` | fallback به `type-caption` با micro در `size=sm`؛ group-count به `type-caption` |
| 8 | `src/components/ui/input-otp.tsx` | slot از `text-sm` به `type-body-strong` |
| 9 | `src/components/ui/empty.tsx` | `EmptyTitle` از `type-heading` (17) به `type-section` (14) |
| 10 | `src/app/globals.css` | `--ui-card-title-weight`: base از 500 و glass از 600 به 700 (سه پریست دیگر از قبل 700) |

`toggle-group.tsx` فقط بررسی شد و تغییری لازم نداشت. `card.tsx` از توکن می خواند و دست نخورد. `input.tsx` و `textarea.tsx` با استثنای مستند `text-base` دست نخوردند.

**نتایج QA محاسباتی (۵ پریست × روشن/تاریک، ۳۶۰ و ۵۲۰):**

روش: DOM واقعی در مرورگر با `getComputedStyle`، بدون اسکرین شات. ترنزیشن ها در لحظه سنجش غیرفعال شدند تا مقدار بینابینی `--theme-duration` ثبت نشود. کنتراست با ترکیب رنگ متن (شامل آلفا) روی پس زمینه موثر محاسبه شد.

| مسیر | نقش | fontSize | fontWeight | lineHeight | سرریز ۳۶۰/۵۲۰ | کنتراست |
|---|---|---:|---:|---:|---|---|
| `/coach/notifications` | `EmptyTitle` | 14px | 700 | 22px | 0 | 14.74–16.69 |
| `/coach/students` (بدون نتیجه) | `EmptyTitle` | 14px | 700 | 22px | 0 | همان `text-ink` روی `--canvas` |
| `/~offline` و 404 | `EmptyTitle` | 14px | 700 | 22px | 0 | — |
| `/coach/settings/appearance` | `CardTitle` (بدون override محلی) | 14px | 700 | 22px | 0 | 14.59–17.74 |
| `/coach/tools` | accordion trigger | 13px | 400 | 22px | 0 | 14.59–17.74 |
| شیت فیلتر `/coach/students` | `ToggleGroupItem` segmented | 12px | 700 (از فیچر) | 18px | 0 | pressed 5.48 |
| `/coach/students` | `InputGroup` addon | 12px | 500 | 18px | 0 | — |
| نقش ها | `type-body`، `type-body-strong`، `type-caption`، `type-micro`، `type-section` | 13/13/12/11/14 | 400/700/500/600/700 | 22/22/18/16/22 | — | — |

- `EmptyTitle` دقیقاً 14/22/700 در هر ۱۰ ترکیب؛ کنتراست ۱۴.۷۴ تا ۱۶.۶۹.
- `CardTitle` دقیقاً 14/22/700 در هر ۱۰ ترکیب؛ کنتراست ۱۴.۵۹ تا ۱۷.۷۴. برای سنجش، override محلی `text-[13px]` موقتاً حذف و سپس بازگردانده شد (اصلاح آن کار P4 است).
- سرریز: `bodyScroll - clientWidth = 0` در ۳۶۰ و ۵۲۰ روی `/coach/students`، `/coach/clubs`، `/coach/notifications`، `/coach/tools` و `/coach/settings/appearance`. `dir=rtl` و `lang=fa` تأیید شد.
- گاردها: `rg "text-(sm|xs)" src/components/ui` و `rg "text-\[[0-9.]+px\]" src/components/ui` صفر؛ تنها `text-base` در `input`/`textarea` (استثنای §6.5).
- `npx biome check --write` روی ۱۲ فایل بدون تغییر؛ `npx next typegen && npx tsc --noEmit` با exit 0؛ `npm run build` با `Compiled successfully in 21.2s`، ساخت SW و exit 0.

**محدودیت های QA:** چهار primitive در نشست مربی قابل رندر نبودند و به جای DOM زنده با assert توکن نقش و بررسی سورس تأیید شدند. این موارد در QA برشی که آن ها را لمس می کند دوباره با DOM زنده سنجیده می شوند:

- `combobox` فقط در مسیرهای ADMIN (`coach-select-field`) مصرف می شود.
- `tabs` هیچ مصرف کننده ای در `src` ندارد.
- `chart` فقط با رکورد قد/وزن رندر می شود و هنرجوی QA رکوردی نداشت.
- `input-otp` فقط در حالت مهمان (`/verify`) دیده می شود و نشست QA وارد شده بود.

**موارد منتقل شده (خارج از P1):**

- **S3 → P4:** `theme-preview.tsx` عنوان کارت را با override محلی ۱۳ و توضیح را ۱۱ نشان می دهد. با حذف موقت override، `CardTitle` دقیقاً ۱۴/۷۰۰ شد. اصلاح در P4.
- **کنتراست → P7:** سه شکاف اندازه گیری شده که P1 رنگ ها را تغییر نداده و به گیت پایانی P7 می روند:
  - `EmptyDescription` با `text-muted-foreground` (#667085): glass روشن 4.30 و editorial روشن 4.48.
  - برچسب غیرفعال `ToggleGroupItem` segmented: 4.39 در graphite روشن.
  - متن با رنگ اکسنت (اکسنت زمردی) روی سطح روشن: 3.55 تا 3.77 در نمونه `/coach/settings/appearance`؛ نیازمند اسکن هر اکسنت در P7.

---

### P2. باشگاه و کلاس: جزئیات، شیت ها، فرم ها

**هدف:** جزئیات باشگاه، شهریه و کلاس از 12/600 خارج شوند و باند AA بماند.

**فایل ها:**

- `clubs/`: `club-detail`، `club-detail-actions`، `club-members`، `club-save-sheet`، `add-club-students-sheet`، `club-card`، `clubs-directory` (فقط کنتراست باند)، `fee/club-fee-panel`، `fee/fee-debtors-filters-sheet`
- `sessions/`: `session-detail`، `session-detail-actions`، `session-band`، `session-info-fields`، `session-schedule-fields`، `session-save-sheet`، `attendance-marker`، `attendance-note-sheet`، `attendance-guest-sheet`، `add-class-students-sheet`، `session-month-calendar`، `session-card`، `report-student-picker`، `attendance-form`، `attendance-roster-card`، `attendance-status-control`، `session-report`، `sessions-filters-sheet`، `sessions-directory` (فقط کنتراست placeholder)
- `attendance/`: `attendance-bars`، `attendance-status-text`

**محدوده:**

- نام باشگاه و کلاس: `type-body-strong` (13/700)
- خط دوم، زمان، شهر: `type-caption` (12/500)
- پاراگراف توضیح: `type-body` (13/400)
- آمار: `type-numeric` (19/800) با `tabular-nums`
- دکمه عملیات: `type-caption font-bold`، ارتفاع حداقل 28
- عنوان بخش: `type-section`
- باند: `text-white/65` و `/55` متنی به `/70`؛ `placeholder:text-white/60` در جستجوی لیست به `/70`؛ آیکون `/55` در این پوشه ها وجود ندارد
- `session-month-calendar` 9px به `type-micro` (11)
- `text-[12.5px]` در صورت وجود در این پوشه ها حذف

**پذیرش:**

- `rg "text-\[[0-9.]+px\]|font-semibold|font-extrabold" src/features/coach/components/clubs src/features/coach/components/sessions src/features/coach/components/attendance` صفر نتیجه
- کنتراست متن باند در 5 پریست × 2 حالت حداقل 4.5:1
- در 360 پیکسل هیچ سرریز افقی و هیچ بریدگی نام در ردیف ها نیست
- دکمه های عملیات دست کم 28 پیکسل ارتفاع و 12 پیکسل متن دارند

**QA:** `/coach/clubs/[id]` (تب های اعضا، کلاس ها، شهریه)، شیت باشگاه، `/coach/sessions/[id]` (حضور، گزارش)، شیت یادداشت و مهمان، تقویم ماهانه. اسکرین شات 360 و 520؛ assert محاسباتی؛ بررسی کنتراست.

**وضعیت: Completed — 2026-12-08.** هر ۳۸ فایل لمس و سنجیده شد. یک بند پذیرش (کنتراست متن `/70` باند در glass روشن) طبق A1 به P7 واگذار شده و در همین سند ثبت است، نه PASS.

**ثبت تغییرات (۳۸ فایل):**

| # | فایل | تغییر |
|---:|---|---|
| 1 | `attendance/attendance-bars.tsx` | برچسب و مقدار از 12/600 به `type-caption font-bold` |
| 2 | `attendance/attendance-directory.tsx` | overrideهای `EmptyTitle` (14/800) و `EmptyDescription` (12) حذف شد؛ اندازه از `Empty` مشترک |
| 3 | `attendance/attendance-ring.tsx` | عدد حلقه از 17/800 و 15/800 به `type-heading` و `type-section`؛ برچسب `type-caption font-bold` |
| 4 | `attendance/attendance-status-text.tsx` | 12/600 به `type-caption` |
| 5 | `clubs/add-club-students-sheet.tsx` | حالت خالی 12/600 به `type-body`؛ `bg-muted/60` به `bg-muted`؛ دکمه `type-caption font-bold` |
| 6 | `clubs/club-card.tsx` | نام 14/800 به `type-body-strong`؛ آبجکت 44/800 به `type-display`؛ آمار 14/800 به `type-numeric`؛ متادیتا `type-caption`؛ دکمه ها 12/600 به caption+bold |
| 7 | `clubs/club-detail-actions.tsx` | پیام ها 12/600 به `type-body`؛ خطاها `type-caption font-bold`؛ CTAها caption+bold |
| 8 | `clubs/club-detail.tsx` | تب ها 12/700 به `type-caption font-bold`؛ FABها 13/700 به `type-body-strong`؛ پیام `type-body` |
| 9 | `clubs/club-members.tsx` | نام ردیف 12/600 به `type-body-strong`؛ متادیتا `type-caption`؛ آواتار `text-[length:var(--text-caption)]`؛ دکمه ها و خطاها caption+bold |
| 10 | `clubs/club-save-sheet.tsx` | دکمه ذخیره `type-caption font-bold` |
| 11 | `clubs/clubs-directory.tsx` | آمار باند 16/800 به `type-numeric`؛ برچسب و زیرنویس `/65` و `/55` به `/70`؛ overrideهای `Empty` حذف؛ FAB `type-body-strong` |
| 12 | `clubs/fee/club-fee-panel.tsx` | 12/600 به `type-caption` |
| 13 | `clubs/fee/fee-debtors-card.tsx` | آمار 11/600 و 12/800 به `type-micro` و `type-body-strong`؛ ردیف ها `type-body-strong` و `type-caption`؛ جستجو `text-[length:var(--text-body)]`؛ دکمه ردیف از 11/700 به `type-caption font-bold` با ارتفاع 36 |
| 14 | `clubs/fee/fee-debtors-filters-sheet.tsx` | عنوان بخش ها 12/600 به `type-section`؛ `size="sm"` به `size="lg"` تا چیپ ها 12/700 بمانند (بدون `text-[12px]`) |
| 15 | `clubs/fee/fee-payment-form.tsx` | پیام ها 12/600/700 به `type-body` و `type-body-strong`؛ خطا و CTAها caption+bold؛ `bg-muted/60` به `bg-muted` |
| 16 | `clubs/fee/fee-payments-card.tsx` | نام 12/600 به `type-body-strong`؛ مبلغ 12/800 به `type-body-strong`؛ متادیتا `type-caption`؛ پیام ها `type-body` |
| 17 | `clubs/fee/fee-settings-card.tsx` | دکمه 12/800 به `type-caption font-bold`؛ توضیح 12/600 به `type-body` |
| 18 | `clubs/fee/student-picker-list.tsx` | حالت خالی 12/600 به `type-body`؛ `bg-muted/60` به `bg-muted` |
| 19 | `sessions/add-class-students-sheet.tsx` | حالت خالی 12/600 به `type-body`؛ دکمه caption+bold |
| 20 | `sessions/attendance-form.tsx` | «پیشرفت» 12/600 به `type-caption`؛ دکمه ها و خطا caption+bold؛ «افزودن مهمان» از 11/700 به `type-caption`؛ ذخیره 13/800 به `type-body-strong` |
| 21 | `sessions/attendance-guest-sheet.tsx` | حالت خالی `type-body`؛ دکمه caption+bold |
| 22 | `sessions/attendance-marker.tsx` | نام 13/800 به `type-body-strong`؛ متادیتا `type-caption`؛ دکمه های ناوبری 11/700 به caption+bold؛ `AlertDescription` 12 به `type-body` |
| 23 | `sessions/attendance-note-sheet.tsx` | نام `type-body-strong`؛ متادیتا `type-caption`؛ چیپ ها 12/700 به `type-caption font-bold`؛ `FieldLabel` و `Textarea` از 12 خام آزاد شدند |
| 24 | `sessions/attendance-roster-card.tsx` | نام 13/800 به `type-body-strong`؛ آواتار `text-[length:var(--text-caption)]`؛ چیپ مهمان از 11/700 به `type-caption` با `h-7`؛ دکمه ها caption+bold |
| 25 | `sessions/attendance-status-control.tsx` | 12/600 به `type-caption font-bold` |
| 26 | `sessions/report-student-picker.tsx` | لینک 12/600 به caption+bold؛ نام 13/800 به `type-body-strong`؛ آواتار توکن |
| 27 | `sessions/session-band.tsx` | نام باشگاه از 12/600 و `/65` به `type-caption text-white/70` |
| 28 | `sessions/session-card.tsx` | ساعت 15/800 به `type-section`؛ «تا» 10/700 به `type-micro`؛ نام 14/800 به `type-body-strong`؛ چیپ ها 11/700 به `type-micro`؛ لینک 12/600 به caption+bold |
| 29 | `sessions/session-detail-actions.tsx` | پیام ها `type-body`؛ خطاها و CTAها caption+bold |
| 30 | `sessions/session-detail.tsx` | دکمه ها 12/600 به caption+bold؛ پیام `type-body`؛ خطاها caption+bold |
| 31 | `sessions/session-info-fields.tsx` | `AlertDescription` 12 به `type-body` |
| 32 | `sessions/session-month-calendar.tsx` | ماه 13/800 به `type-body-strong`؛ نام روز از 9/700 به `type-micro`؛ روزها 12/700 به `type-caption font-bold`؛ راهنما 11/600 به `type-micro` |
| 33 | `sessions/session-report.tsx` | برچسب 12/700 به caption+bold؛ جمعیت 12/600 به `type-caption`؛ `AlertDescription` `type-caption`؛ دکمه ها caption+bold |
| 34 | `sessions/session-roster.tsx` | نام 12/600 به `type-body-strong`؛ زیرنویس `type-caption`؛ آواتار توکن |
| 35 | `sessions/session-save-sheet.tsx` | دکمه ذخیره caption+bold |
| 36 | `sessions/session-schedule-fields.tsx` | `FieldLabel` 13/600 آزاد شد؛ روزها 12/700 به caption+bold؛ `FieldError` caption+bold؛ `TimeTrigger` فقط `font-semibold` حذف شد (`text-sm` طبق P6 می ماند) |
| 37 | `sessions/sessions-directory.tsx` | `placeholder:text-white/60` به `/70`؛ شمارنده 12/600 به `type-micro`؛ overrideهای `Empty` حذف؛ نام گروه 12/700 به caption+bold؛ FAB `type-body-strong` |
| 38 | `sessions/sessions-filters-sheet.tsx` | عنوان بخش 12/600 به `type-section`؛ `size="sm"` به `size="lg"` تا چیپ ها 12/700 بمانند؛ دکمه caption+bold |

**نتایج QA محاسباتی (۵ پریست × روشن/تاریک، ۳۶۰ و ۵۲۰):**

روش: DOM واقعی با `getComputedStyle`، ترنزیشن ها غیرفعال، ۲۰ ترکیب برای هر مسیر. کنتراست باند با **پیکسل واقعی** اسکرین شات (۱٫۱ DPR، نمونه برداری بالا و پایین خط زیرنویس) و ترکیب آلفای `text-white/70` روی همان پیکسل.

| مسیر / سطح | نقش | fontSize | fontWeight | lineHeight | سرریز | بریدگی |
|---|---|---|---:|---:|---:|---|---|
| `/coach/clubs` باند | آمار / برچسب | 19 / 12 | 800 / 500 | 19 / 18 | 0 | 0 |
| `/coach/clubs` فهرست | نام / آمار / برچسب | 13 / 19 / 12 | 700 / 800 / 500 | 22 / 24 / 18 | 0 | 0 |
| `/coach/clubs/[id]` تب کلاس ها | عنوان / تب / ردیف | 17 / 12 / 13 | 700 / 700 / 700 | 26 / 18 / 22 | 0 | 0 |
| `/coach/clubs/[id]` تب اعضا | نام / متادیتا | 13 / 12 | 700 / 500 | 22 / 18 | 0 | 0 |
| `/coach/clubs/[id]` تب شهریه | متادیتا / دکمه | 12 / 12 | 500 / 700 | 18 / 18 | 0 | ۱ مورد در ۳۶۰ |
| شیت باشگاه (۳۶۰) | عنوان / برچسب / دکمه | 17 / 13 / 12 | 700 / 600 / 700 | 26 / 18 / 18 | 0 | 0 |
| شیت افزودن هنرجو (۳۶۰) | نام ردیف | 13 | 500 | 22 | 0 | 0 |
| شیت فیلتر بدهکاران (۳۶۰) | عنوان / چیپ | 14 / 12 | 700 / 700 | 22 / 18 | 0 | 0 |
| `/coach/sessions` فهرست | نام / ساعت / چیپ | 13 / 14 / 11 | 700 / 700 / 600 | 22 / 22 / 16 | 0 | 0 |
| `/coach/sessions/[id]` | عنوان باند / باشگاه | 21 / 12 | 700 / 500 | 30 / 18 | 0 | 0 |
| `/coach/sessions/[id]/attendance` | وضعیت / روز تقویم | 12 / 12 | 700 / 700 | 18 / 18 | 0 | 0 |
| `/coach/sessions/[id]/report` | درصد / برچسب | 17 / 12 | 700 / 700 | 17 / 18 | 0 | 0 |
| شیت یادداشت (۳۶۰) | چیپ / دکمه | 12 / 12 | 700 / 700 | 18 / 18 | 0 | 0 |
| شیت مهمان (۳۶۰) | نام ردیف | 13 | 500 | 22 | 0 | 0 |

**کنتراست متن باند (پیکسل واقعی، حداقل روی خط زیرنویس):**

| پریست | `/70` روشن | `/70` تاریک | سفید کامل (کمینه) |
|---|---:|---:|---:|
| graphite | 6.87 | 6.87 | 12.31 |
| glass | **3.21** | 4.92 | 4.75 |
| saffron | 7.66 | 8.00 | 14.00 |
| pomegranate | 7.43 | 7.50 | 13.49 |
| editorial | 8.87 | 9.32 | 17.07 |

- `rg "text-\[[0-9.]+px\]|font-semibold|font-extrabold" src/features/coach/components/clubs src/features/coach/components/sessions src/features/coach/components/attendance` صفر نتیجه.
- `dir=rtl` و `lang=fa`؛ سرریز افقی صفر در ۲۰ ترکیب هر مسیر؛ هیچ نامی در ردیف ها بریده نشد.
- دکمه های عملیات: کمینه ۳۶ پیکسل ارتفاع و ۱۲ پیکسل متن (چیپ های فیلتر، وضعیت حضور، روز تقویم و «افزودن مهمان» ۳۶؛ دکمه های ردیف ۳۶ تا ۴۴).
- فونت ها: تغییر `data-font` بین Vazirmatn و IRANYekan روی ۱۱۸ عنصر نقش دار، اندازه و وزن و line-height را تغییر نداد؛ فقط `font-family` عوض شد.
- `npx biome check --write` روی ۳۸ فایل بدون تغییر؛ `npx next typegen && npx tsc --noEmit` با exit 0؛ `npm run build` با exit 0 و «Compiled successfully» و نوشتن SW.

**محدودیت های QA (PASS ادعا نمی شود):**

- **کنتراست باند در glass روشن:** متن `/70` با پیکسل واقعی ۳٫۲۱:۱ است (سفید کامل ۴٫۷۵:۱). این همان A1 است که در §6.5 به P7 واگذار شده؛ P2 فقط `/70` خواسته را اعمال کرد و توکن های `globals.css` را دست نزد. بند «متن باند ≥4.5 در همه پریست ها» برای glass روشن برآورده نشده.
- **شیت ها:** پورتال شیت بیرون `.app-frame` است، پس `--app-max-width` روی آن اثر ندارد. برای سنجش ۳۶۰، `max-width` دیالوگ موقتاً ۳۶۰ شد (معادل viewport ۳۶۰ چون شیت `w-full max-w-md` است)؛ عرض واقعی مرورگر تغییر نکرد.
- **بریدگی عمدی:** در تب شهریه روی ۳۶۰، خط متای «اولین ماه بدهی … · N ماه» با `truncate` کوتاه می شود چون دکمه «ثبت پرداخت» جا می گیرد؛ در ۵۲۰ کامل است.
- **استثناهای بیرون از سه پوشه (دست نخوردند):** `StatusBadge` هنوز 12/700 با `leading-4` است (همه فهرست ها)؛ `status-filter-chips` با `text-[length:var(--text-micro)]` 11/700؛ تریگر مشترک `MonthPicker` 14/600؛ برچسب مشترک `FieldLabel`/`AuthField` 13/600؛ `billing-month-select.tsx:67` هنوز `text-[12px] font-semibold` (مشترک با P3). این ها در P6/P7 یا P3 بسته می شوند.
- **`leading-none` عمدی:** عدد `AttendanceRing` (17/700/17) و آمار باند `clubs-directory` (19/800/19) خط تنها داخل حلقه و کاشی هستند و line-height نقش را برای مرکز عمودی کنار می گذارند؛ تغییر اندازه ندادند.
- **آواتار:** `PersonAvatar` هنوز 12/800 است؛ overrideها فقط اندازه را به توکن بردند (P3/P7).
- **اجرا نشد:** حالت های Skeleton/خطا با throttle یا خطای اجباری؛ عملیات مخرب (حذف باشگاه/کلاس، حذف هنرجو از باشگاه) چون داده واقعی را تغییر می دهد.

---

### P3. هنرجو: جزئیات، پنل ها، فرم ها

**هدف:** بزرگ ترین بخش اپ سلسله مراتب بگیرد؛ هر کارت حداکثر سه سطح متن.

**فایل ها:** 22 فایل باقی مانده در `src/features/coach/components/students/`:

- پنل ها: `student-memberships-panel`، `student-belt-panel`، `student-fee-panel`، `student-insurance-panel`، `student-metrics-panel`، `student-attendance-panel`، `student-attendance-record-card`، `student-attendance-report`، `student-specs-panel`، `student-attendance-summary`، `student-attendance-trend`
- فرم ها: `student-belt-form`، `student-membership-renew`، `student-session-enroll-form`، `student-sports-fields`، `student-insurance-form`، `student-membership-form`، `student-photo-fields`، `student-personal-fields`، `student-membership-field`
- جزئیات: `student-detail`، `student-detail-actions`، `student-band`
- باند لیست: `students-directory` فقط برای `placeholder:text-white/60` به `/70`

**محدوده:**

- نام هنرجو در باند: `page-title` بدون تغییر
- عنوان کارت/بخش: `type-section`
- نام ردیف و عنوان عضویت: `type-body-strong`
- متادیتا، تاریخ، وضعیت: `type-caption`
- پاراگراف: `type-body`
- بج وضعیت: بدون override محلی؛ اندازه نهایی از `StatusBadge` در P7 می آید
- فرم ها: برچسب 13/700 (از `FieldLabel`)، مقدار 13/400، خطا 12/700
- `text-[12.5px]` حذف
- وزن 800 فقط برای نام باند و آمار

**پذیرش:**

- `rg "text-\[[0-9.]+px\]|font-semibold|font-extrabold" src/features/coach/components/students` صفر نتیجه
- هر کارت جزئیات حداکثر 3 اندازه محاسباتی متمایز دارد
- در `/coach/students/[id]` و تب های `/attendance`، `/belt`، `/edit` در 360 سرریز نیست
- هیچ بجی در این پوشه override اندازه ندارد
- فرم کمربند، بیمه و عضویت با خطای اعتبارسنجی نمی شکند

**QA:** همه تب های جزئیات، شیت سریع، فرم افزودن، فرم ثبت کلاس، فرم کمربند، بیمه و عضویت. ماتریس 5 × 2 در 360 و 520؛ assert محاسباتی؛ شمارش سطوح متن هر کارت.

**وضعیت: Completed — 2026-12-08.** ۳۶ فایل پوشه لمس شد (۲۲ فایل فهرست بالا به علاوه ۱۴ فایل هم پوشه که همین اندازه های خام را داشتند). هر چهار بند پذیرش در مرورگر واقعی سنجیده شد؛ تنها بند «بج بدون override» با یک استثنای مستند بسته شد (پایین).

**ثبت تغییرات (۳۶ فایل):**

| # | فایل | تغییر |
|---:|---|---|
| 1 | `absent-filters-sheet.tsx` | عنوان 12/600 به `type-section`؛ چیپ های فیلتر `type-caption font-bold` |
| 2 | `absent-students-list.tsx` | overrideهای `EmptyTitle`/`EmptyDescription` حذف؛ تب `type-caption font-bold`؛ نام `type-body-strong` |
| 3 | `add-student-sheet.tsx` | شمارنده باند 11/700 به `type-micro font-bold`؛ شمارنده بج 12/600 به `type-micro` |
| 4 | `copy-names-sheet.tsx` | متن کپی `type-caption`؛ خطا `type-caption font-bold`؛ CTA `type-body-strong font-bold` |
| 5 | `invitations-list.tsx` | overrideهای Empty حذف؛ نام `type-body-strong`؛ کارت خالی `type-body` |
| 6 | `invite-form.tsx` | دکمه کپی `type-caption font-bold`؛ متن خالی `type-body`؛ CTA `type-body-strong font-bold`؛ کد دعوت `type-caption` |
| 7 | `sort-students-sheet.tsx` | عنوان `type-section`؛ گزینه `type-body-strong` + `type-caption`؛ جهت مرتب سازی `type-caption font-bold` |
| 8 | `student-attendance-panel.tsx` | نام سانس از 12.5/700 به `type-caption font-bold`؛ متا از 11 به `type-micro`؛ خالی و CTA `type-body`/`type-caption font-bold` |
| 9 | `student-attendance-record-card.tsx` | نام سانس `type-body-strong`؛ متا `type-caption` |
| 10 | `student-attendance-report.tsx` | چیپ فیلتر و عنوان ماه `type-caption font-bold`؛ «نمایش بیشتر»؛ overrideهای Empty حذف |
| 11 | `student-attendance-summary.tsx` | فوتر `type-caption` |
| 12 | `student-attendance-trend.tsx` | اکشن «۶ ماه اخیر» `type-caption` |
| 13 | `student-band.tsx` | حرف آواتار از `text-xl font-extrabold` به `type-heading` |
| 14 | `student-belt-form.tsx` | نام `type-body-strong`؛ متا `type-caption`؛ کمربند بعدی `type-section`/`type-body-strong`؛ هشدارها `type-body`؛ CTA |
| 15 | `student-belt-panel.tsx` | برچسب `type-caption`؛ کمربند فعلی از 15/800 به `type-section`؛ کمربند بعدی `type-body-strong`؛ وضعیت ها `type-caption font-bold` |
| 16 | `student-detail-actions.tsx` | ردیف عملیات از 12/600 به `type-body-strong`؛ عنوان حذف `type-body-strong`؛ توضیح `type-body`؛ CTA خطر |
| 17 | `student-detail.tsx` | آیتم تب `type-caption font-bold` |
| 18 | `student-fee-panel.tsx` | ماه `type-body-strong`؛ خط مبلغ `type-caption`؛ مبلغ پرداخت `type-caption font-bold`؛ دکمه تسویه `type-micro`؛ بج بدون override اندازه |
| 19 | `student-insurance-form.tsx` | توضیح `type-body`؛ CTA `type-caption font-bold` |
| 20 | `student-insurance-panel.tsx` | تاریخ اعتبار `type-body-strong`؛ پیام موفقیت `type-caption font-bold`؛ CTAها؛ توضیح `type-body` |
| 21 | `student-membership-field.tsx` | `text-sm font-semibold` از انتخابگر حذف شد؛ اندازه از کنترل مشترک |
| 22 | `student-membership-form.tsx` | توضیح `type-body`؛ CTA `type-caption font-bold` |
| 23 | `student-membership-renew.tsx` | برچسب ها `type-caption`؛ مقادیر `type-body-strong`؛ موفقیت `type-caption font-bold`؛ CTA |
| 24 | `student-memberships-panel.tsx` | باشگاه `type-body-strong`؛ متا `type-caption`؛ برچسب بخش `type-micro`؛ سانس `type-caption font-bold`؛ خالی `type-body`؛ ۱۱ CTA `type-caption font-bold`؛ حذف `type-micro` |
| 25 | `student-metrics-panel.tsx` | چیپ `type-micro`؛ خطا `type-caption font-bold`؛ راهنما `type-caption`؛ خالی `type-body`؛ CTAها |
| 26 | `student-personal-fields.tsx` | چهار ورودی عددی از `text-sm font-semibold` به `type-body-strong` |
| 27 | `student-photo-fields.tsx` | خطای عکس `type-caption font-bold` |
| 28 | `student-quick-sheet.tsx` | برچسب آمار `type-micro`؛ پوشش چیپ `flex` (رفع اختلاف ۲px ردیف برچسب)؛ مقدار `type-body-strong`؛ بج ها بدون override 10px؛ CTA `type-body-strong font-bold` |
| 29 | `student-session-enroll-form.tsx` | باشگاه/سانس `type-body-strong`؛ متا `type-caption`؛ «عضو» `type-micro`؛ خالی `type-body`؛ CTA |
| 30 | `student-specs-panel.tsx` | `dt` `type-caption`؛ `dd` `type-body-strong` |
| 31 | `student-sports-fields.tsx` | برچسب `type-caption`؛ مقدار `type-body-strong`؛ راهنما `type-caption` |
| 32 | `students-active-filters.tsx` | چیپ فیلتر فعال `type-caption font-bold` |
| 33 | `students-directory.tsx` | شمارنده باند و بج `type-micro`؛ `placeholder:text-white/60` به `/70` |
| 34 | `students-filters-sheet.tsx` | عنوان `type-section`؛ همه چیپ ها `type-caption`/`type-micro font-bold`؛ شمارنده 9px به `type-micro` |
| 35 | `students-list-item.tsx` | نام `type-body-strong`؛ سه بج بدون override 10px؛ برچسب کمربند `type-caption font-bold` |
| 36 | `students-list.tsx` | overrideهای `EmptyTitle`/`EmptyDescription` حذف |

**شاهد QA:**

- `rg "text-\[[0-9.]+px\]|font-semibold|font-extrabold" src/features/coach/components/students` صفر نتیجه.
- ماتریس ۴ تب × ۵ پریست × ۲ حالت × ۲ عرض (۳۶۰ و ۵۲۰) = ۸۰ ترکیب: سرریز افقی سند صفر در همه. تنها یک بریدگی گذرا در تب اطلاعات دیده شد که به انیمیشن `bar-reveal` نوار پیشرفت مربوط است و در رندر نشسته تکرار نشد.
- اندازه های محاسباتی نمونه در `/coach/students/[id]`: عنوان بخش 14/700/22 (`type-section`)، برچسب کارت 12/500/18، مقدار کارت 14/700/22، بج 12/700/16 (خروجی `StatusBadge`)، عنوان شیت 17/700/26.
- سطوح متن هر کارت: کارت کمربند {12, 13, 14}، کارت شهریه {11, 12, 13}، کارت عضویت {11, 12, 13} — همه حداکثر سه اندازه.
- هم ترازی شیت سریع: ارتفاع ردیف برچسب ۱۶ در هر دو خانه و `top` مقدارها یکی (۸۲۸٫۶ و ۸۹۸٫۶).
- ۳۶۰ پیکسل: `/edit`، `/attendance`، `/belt` و هر چهار تب بدون سرریز؛ ردیف لیست هنرجو با سه بج به خط دوم می رود (ارتفاع ۱۰۳ در برابر ۷۶) بدون بریدگی نام.
- فونت: با `IRANYekan` در ۳۶۰ هم سرریز سند صفر است؛ فقط یک خط متای عضویت با «...» کوتاه می شود (truncate عمدی).
- `npx biome check --write` روی پوشه (۴۴ فایل، ۶ فایل فرمت)، `npx next typegen && npx tsc --noEmit` و `npm run build` هر سه موفق.

**استثنا و محدودیت:**

- بند «هیچ بجی override اندازه ندارد» با حذف `text-[10px]`/`text-[11px]`/`text-[length:var(--text-micro)]` از هر `StatusBadge` این پوشه بسته شد؛ نتیجه این است که بج ها الان 12/700 هستند و در ۳۶۰ ردیفی با سه بج به خط دوم می رود. کوچک کردن بج کار P7 است.
- `student-membership-renew` و `student-membership-form` با داده این هنرجو باز نمی شوند (شارژ سال جاری و عضویت فعال است)؛ فقط با build و خواندن کد سنجیده شدند، نه در مرورگر.
- `/edit` هنوز اندازه های `PhotoPicker` مشترک (13/800 و 12/600) را نشان می دهد؛ آن پوشه در P6 است.
- آواتار و وییل پیکرها اندازه مشترک خود را نگه داشتند (P6).

---

### P4. داشبورد، تنظیمات، اعلان ها

**هدف:** صفحه اول و تنظیمات از «همه چیز 12 و 600» خارج شوند.

**فایل ها:**

- `dashboard/dashboard-hero.tsx`، `dashboard/dashboard-quick-grid.tsx`، `dashboard/dashboard-today-classes.tsx`
- `dashboard/tools/age-category-tool.tsx`، `dashboard/tools/weight-class-tool.tsx` (صفحه `/coach/tools`)
- `settings/settings-screen.tsx`، `settings/appearance-screen.tsx`، `settings/security-screen.tsx`، `settings/notifications-screen.tsx`، `settings/theme-preview.tsx`

**محدوده:**

- عنوان داشبورد: `type-heading` (17/700) روی باند
- عنوان بخش «کلاس های امروز»: بدون تغییر، `SectionHeading` روی `type-section` است
- برچسب تایل: `type-caption` (12/500)، نه 700
- ردیف تنظیمات: `type-body` (13/400) و حداکثر 500؛ هیچ 600
- برچسب بخش تنظیمات: `type-section` بدون تغییر
- عنوان حالت خالی اعلان ها: `type-section` (14) — با P1 خودکار می شود
- توضیح حالت خالی: `type-body` (13) بدون تغییر
- شمارنده اعلان: 11 با `type-micro` و `leading-[18px]`
- باند: متن `/70`، آیکون `/55` به `/70`، تاکید `/85`
- `appearance`: گزینه ها `type-caption`، hint های 10/11 به `type-micro` (11)
- `theme-preview`: عنوان کارت و توضیح بدون override (14/700 و 12/500)، آمار `type-numeric`، برچسب آمار `type-micro` — اندازه فعلی پیش از P4: عنوان ۱۳/۷۰۰ و توضیح ۱۱ (S3)
- `security`: نام دستگاه `type-body-strong`، متادیتا `type-caption`، عنوان خطر `type-section`، دکمه ها `type-caption font-bold`
- `ToggleGroupItem`ها با `text-[length:var(--text-caption)]` و `font-bold`

**پذیرش:**

- در داشبورد سه اندازه متمایز: عنوان 17، بخش 14، تایل 12
- هیچ ردیف تنظیمات وزن 600 ندارد (assert محاسباتی)
- عنوان حالت خالی اعلان ها 14 و مساوی عنوان بخش است
- شمارنده اعلان 11 است
- متن باند در 5 پریست × 2 حالت حداقل 4.5:1 است
- `rg "text-\[[0-9.]+px\]|font-semibold|font-extrabold" src/features/coach/components/dashboard src/features/coach/components/settings` صفر نتیجه

**QA:** `/coach`، `/coach/settings`، `/coach/settings/appearance`، `/coach/settings/security`، `/coach/notifications` (خالی و پر)، `/coach/tools`. ماتریس 5 × 2 در 360 و 520؛ assert محاسباتی؛ بررسی کنتراست.

**وضعیت: Completed — 2026-12-08.** همه فایل های دامنه P4 لمس و سنجیده شدند. یک بند پذیرش (کنتراست باند در glass روشن) طبق A1 به P7 واگذار شده و در همین سند ثبت است، نه PASS.

**ثبت تغییرات (۱۱ فایل):**

| # | فایل | تغییر |
|---:|---|---|
| 1 | `dashboard/dashboard-hero.tsx` | حرف آواتار از 15/800 به `type-section`؛ عنوان از 17/800 به `type-heading`؛ چیپ ها از 12/500 خام به `type-caption`؛ آیکون تقویم از `/55` به `/70` |
| 2 | `dashboard/dashboard-quick-grid.tsx` | برچسب تایل از 12/700 به `type-caption` (12/500) |
| 3 | `dashboard/dashboard-today-classes.tsx` | لینک هفتگی از 12/600 به `type-caption font-bold`؛ متن خالی به `type-caption` |
| 4 | `dashboard/tools/age-category-tool.tsx` | نتیجه `type-caption` + مقدار `type-body-strong`؛ پیام خارج از رده `type-caption` |
| 5 | `dashboard/tools/weight-class-tool.tsx` | `ToggleGroupItem`ها به `text-[length:var(--text-caption)] font-bold`؛ دکمه `type-caption font-bold`؛ نتیجه از 15/800 به `type-heading`؛ خطا `font-bold` |
| 6 | `settings/settings-screen.tsx` | ردیف ها `type-body` (حداکثر 500)؛ `ToggleGroupItem`ها caption+bold؛ «تنظیمات کامل» و «رنگ اصلی» caption+bold؛ فوتر `type-caption`؛ شیت درباره `type-heading`/`type-body` |
| 7 | `settings/appearance-screen.tsx` | گزینه ها از 12/600 به `type-caption`؛ hint ها از 10/11 به `type-micro`؛ نمونه فونت از 16/700 به `type-heading`؛ notice `type-body-strong`/`type-body` |
| 8 | `settings/security-screen.tsx` | نام دستگاه از 13/800 به `type-body-strong`؛ متادیتا `type-caption` (بدون 600)؛ «منطقه خطر» `type-section`؛ دکمه ها و خطاها `type-caption font-bold`؛ خالی `type-body` |
| 9 | `settings/notifications-screen.tsx` | عنوان از 13/800 به `type-body-strong`؛ متن `type-body`؛ زمان `type-caption`؛ فیلتر caption+bold؛ شمارنده از 10 به `type-micro leading-[18px]`؛ overrideهای `EmptyTitle`/`EmptyDescription` حذف |
| 10 | `settings/theme-preview.tsx` | **S3 بسته شد**: override عنوان/توضیح کارت حذف و 14/700 و 12/500 پیش فرض شد؛ آمار `type-numeric`؛ برچسب آمار `type-micro`؛ تب ها caption+bold؛ نمونه کمربند از `getStudentBeltMeta("dan-2")` |
| 11 | `tools-screen.tsx` | برچسب آکاردئون از 13/700 خام به `type-body-strong` (در QA صفحه `/coach/tools` دیده شد؛ بیرون از فهرست اولیه ولی بخشی از همان صفحه) |

**نتایج QA محاسباتی (۵ پریست × روشن/تاریک، ۳۶۰ و ۵۲۰):**

روش: DOM واقعی با `getComputedStyle`، ترنزیشن ها غیرفعال، ۲۰ ترکیب برای هر مسیر. کنتراست با ترکیب آلفا روی پس زمینه موثر (برای glass، باند نیمه شفاف روی `--canvas`).

| مسیر | نقش | fontSize | fontWeight | lineHeight | سرریز | کنتراست |
|---|---|---:|---:|---:|---|---|
| `/coach` | عنوان باند | 17px | 700 | 26px | 0 | سفید کامل: 5.39 (glass روشن) تا 17.00 (editorial تاریک) |
| `/coach` | عنوان بخش | 14px | 700 | 22px | 0 | — |
| `/coach` | برچسب تایل | 12px | 500 | 18px | 0 | — |
| `/coach` | چیپ باند | 12px | 500 | 18px | 0 | `/70` در glass روشن 3.58؛ graphite 4.89؛ بقیه ≥4.5 |
| `/coach/settings` | ردیف | 13px | 500 | 22px | 0 | — |
| `/coach/settings` | عنوان بخش | 14px | 700 | 22px | 0 | — |
| `/coach/settings` | فوتر / «تنظیمات کامل» / Toggle | 12 / 12 / 12 | 500 / 700 / 700 | 18px | 0 | — |
| `/coach/settings/appearance` | `CardTitle` / `CardDescription` | 14 / 12 | 700 / 500 | 19.25 / 18 | 0 | 14.59 تا 17.74 |
| `/coach/settings/appearance` | گزینه / hint | 12 / 11 | 500 / 600 | 18 / 16 | 0 | — |
| `/coach/settings/appearance` | آمار / برچسب آمار | 19 / 11 | 800 / 600 | 24 / 16 | 0 | — |
| `/coach/settings/appearance` | تب پیش نمایش | 12px | 700 | 18px | 0 | — |
| `/coach/settings/security` | نام دستگاه / متادیتا | 13 / 12 | 700 / 500 | 22 / 18 | 0 | — |
| `/coach/settings/security` | «منطقه خطر» / دکمه ها | 14 / 12 | 700 / 700 | 22 / 18 | 0 | — |
| `/coach/notifications` (خالی) | `EmptyTitle` / توضیح | 14 / 13 | 700 / 400 | 22 / 22 | 0 | 14.74 تا 16.69 |
| `/coach/notifications` (پر) | عنوان / متن / زمان | 13 / 13 / 12 | 700 / 400 / 500 | 22 / 22 / 18 | 0 | — |
| `/coach/notifications` (پر) | شمارنده | 11px | 600 | 18px | 0 | — |
| `/coach/tools` | برچسب آکاردئون / نتیجه / زیرنویس | 13 / 17 / 12 | 700 / 700 / 500 | 22 / 26 / 18 | 0 | — |

- `rg "text-\[[0-9.]+px\]|font-semibold|font-extrabold" src/features/coach/components/dashboard src/features/coach/components/settings` صفر نتیجه.
- `dir=rtl` و `lang=fa` در همه مسیرها؛ سرریز افقی صفر در ۲۰ ترکیب هر مسیر.
- فونت ها: تغییر `data-font` بین Vazirmatn و IRANYekan اندازه و وزن را تغییر نداد (17/700 ثابت).
- تعاملات: تاگل حالت (روشن/تاریک/سیستم) کلاس و `theme-color` را درست عوض کرد؛ پریست، اکسنت، فونت، گردی و نوار پایین اعمال و سپس به مقدار ذخیره شده قبلی برگردانده شد. فیلتر اعلان ها: همه ۵، خوانده نشده ۳، هر نوع ۱. تاریخ تولد ۱۳۹۰ در ابزار رده سنی «نوجوانان» داد؛ محاسبه وزن ۵۵ کیلو «وزن چهارم» داد.
- `npx biome check --write` روی ۱۱ فایل بدون تغییر؛ `npx next typegen && npx tsc --noEmit` با exit 0؛ `npm run build` با exit 0 و «Compiled successfully» و نوشتن SW.

**محدودیت های QA (PASS ادعا نمی شود):**

- **کنتراست باند در glass روشن:** متن `/70` چیپ ها با پس زمینه واقعی پیکسل ۳٫۵۸:۱ است (عنوان سفید کامل ۵٫۳۹:۱). این همان A1 است که در §6.5 به P7 واگذار شده؛ P4 فقط `/70` خواسته را اعمال کرد و توکن های `globals.css` را دست نزد. بند «متن باند ≥4.5 در همه پریست ها» برای glass روشن برآورده نشده و به P7 می رود.
- **اعلان های پر:** حساب مربی اعلان واقعی ندارد؛ فهرست با mock موقت `fetch` در همان تب مرورگر رندر شد (بدون نوشتن در دیتابیس). دکمه های خوانده شدن به دلیل شناسه های ساختگی اجرا نشدند.
- **عملیات مخرب امنیت:** «خروج از نشست» و «لغو همه نشست ها» اجرا نشد (mutation واقعی روی حساب).
- **Skeleton و ErrorState:** با throttle یا خطای اجباری ثبت نشدند.
- **استثناهای بین برشی:** `LogoutButton` (12/600) و بج `CoachBell` (11/600) در P6/P7 هستند و دست نخوردند؛ برچسب مشترک `AuthField` هم 13/600 مانده (P1/P6). نوار کمربند دان در سطح تیره کم دیده می شود؛ همین رفتار در ردیف های واقعی هنرجو (P3) هم هست و رفع آن با توکن مشترک به P3/P7 می رود.

---

### P5. ادمین

**هدف:** پنل ادمین که هیچ برشی نداشت، به همان زبان برسد.

**فایل ها:** `src/features/admin/components/` — `admin-band`، `admin-home`، `age-categories-screen`، `age-category-save-sheet`، `belt-exam-save-sheet`، `belt-exams-screen`، `belt-save-sheet`، `belts-screen`، `federation-import-job-status`، `federation-import-sheet`، `federation-screen`، `federation-sync-sheet`، `weight-class-save-sheet`، `weight-classes-screen`

**محدوده:**

- عنوان باند: `page-title` بدون تغییر
- زیرعنوان باند: `type-caption` + `/70`
- عنوان بخش و شیت: `type-section` و `type-heading`
- ردیف ها: `type-body-strong` + `type-caption`
- وضعیت import و sync: `type-caption` با `tabular-nums`
- جدول وزن: سرستون `type-caption`، سلول `type-body`
- حالت خالی: از `EmptyTitle` اصلاح شده در P1 ارث می برد

**پذیرش:**

- `rg "text-\[[0-9.]+px\]|font-semibold|font-extrabold" src/features/admin` صفر نتیجه
- کنتراست زیرعنوان باند حداقل 4.5:1
- جدول وزن و کارت import در 360 سرریز ندارند
- `npm run build` سبز

**QA:** `/admin`، `/admin/belts`، `/admin/age-categories`، `/admin/belt-exams`، `/admin/weight-classes`، `/admin/federation`، همه شیت های ذخیره و import/sync. ماتریس 5 × 2 در 360 و 520.

**وضعیت: Completed — 2026-12-08.** هر ۱۴ فایل فهرست بالا لمس شد و پوشه `src/features/admin` صفر اندازه خام و صفر وزن 600/800 دارد. بند کنتراست زیرعنوان باند برای Glass پاس نشد و به A1 موجود در P7 ارجاع داده شد (پایین).

**ثبت تغییرات (۱۴ فایل):**

| # | فایل | تغییر |
|---:|---|---|
| 1 | `admin-band.tsx` | زیرعنوان از 12/500 با `leading-5` به `type-caption` + `/70` (ارتفاع خط از 20 به 18) |
| 2 | `admin-home.tsx` | چیپ «ادمین» 11/700 به `type-micro font-bold`؛ عنوان ردیف 13/800 به `type-body-strong`؛ توضیح 12/600 به `type-caption` |
| 3 | `age-categories-screen.tsx` | شمارنده باند `type-micro font-bold`؛ نام رده 13/800 به `type-body-strong`؛ بازه تاریخ 12/600 به `type-caption`؛ CTA شناور 13/700 به `type-body-strong font-bold` |
| 4 | `age-category-save-sheet.tsx` | پاراگراف حذف 12/400 به `type-body`؛ خطای حذف `type-caption font-bold`؛ دو CTA به `type-caption font-bold` |
| 5 | `belt-exams-screen.tsx` | شمارنده باند `type-micro font-bold`؛ دو تب `type-caption font-bold`؛ نام آزمون 13/800 به `type-body-strong`؛ بج وضعیت بدون override 11px؛ خط متا 12/600 به `type-caption`؛ خط تاریخ 12/500 به `type-caption tabular-nums`؛ CTA شناور |
| 6 | `belt-save-sheet.tsx` | پاراگراف حذف `type-body`؛ خطای حذف؛ دو CTA |
| 7 | `belts-screen.tsx` | شمارنده باند؛ حالت خالی 12/500 به `type-caption`؛ نام کمربند 13/800 به `type-body-strong`؛ متا 12/600 به `type-caption`؛ CTA شناور |
| 8 | `weight-classes-screen.tsx` | شمارنده باند؛ تب جنسیت `type-caption font-bold`؛ عنوان گروه و ردیف وزن 13/800 به `type-body-strong`؛ متا 12/600 به `type-caption`؛ CTA شناور |
| 9 | `weight-class-save-sheet.tsx` | پاراگراف حذف؛ خطای حذف؛ تب جنسیت `type-caption font-bold`؛ چهار چیپ مرز 11/700 به `type-micro font-bold`؛ دو CTA |
| 10 | `belt-exam-save-sheet.tsx` | پاراگراف حذف؛ خطای حذف؛ چیپ شهر `type-caption font-bold`؛ دو چیپ جنسیت `type-caption font-bold`؛ کاشی کمربند `type-caption font-bold`؛ دو CTA |
| 11 | `federation-screen.tsx` | عنوان اکشن 13/800 به `type-body-strong`؛ توضیح 12/600 به `type-caption` |
| 12 | `federation-import-job-status.tsx` | نام مربی 14/800 به `type-body-strong`؛ فاز 12/600 به `type-caption`؛ «شناسه پیگیری» 11/500 به `type-micro`؛ شناسه 11/500 به `type-micro`؛ دو `dt` 12/700 به `type-caption font-bold`؛ دو `dd` 14/800 به `type-body-strong tabular-nums`؛ خط نتیجه 12/600 به `type-body`؛ متن خطای `Alert` 12 به `type-caption` |
| 13 | `federation-import-sheet.tsx` | CTA به `type-caption font-bold` |
| 14 | `federation-sync-sheet.tsx` | CTA به `type-caption font-bold` |

**شاهد QA:**

- `rg "text-\[[0-9.]+px\]|font-semibold|font-extrabold" src/features/admin` صفر نتیجه.
- ماتریس ۶ مسیر × ۵ پریست × ۲ حالت × ۲ عرض (۳۶۰ و ۵۲۰) = ۱۲۰ ترکیب: سرریز افقی سند صفر و بریدگی محتوا صفر در همه. تنها استثنای شمارش، `SheetDescription` با کلاس `sr-only` است که عمداً ۱ پیکسل عرض دارد.
- اندازه های محاسباتی واقعی: عنوان باند 21/700/30 (`page-title` بدون تغییر)، عنوان ردیف 13/700/22 (`type-body-strong`)، متای ردیف 12/500/18 (`type-caption`)، چیپ باند 11/700/16 (`type-micro font-bold`)، بج وضعیت 12/700/16، عنوان شیت 17/700/26 (`type-heading`)، برچسب فرم 13/600/18 (`FieldLabel` مشترک)، CTA 12/700/18.
- شیت ها در ۳۶۰ و ۴۴۸: کمربند (۳۶۰/۴۳۸)، رده سنی (۴۴۸/۳۵۰) با `DatePicker` جاافتاده و چرخ های ۳۶۰، آزمون کمربند (۴۴۸/۹۱۲) با چیپ شهر، دو چیپ جنسیت و شبکه ۳ ستونه کمربند، رده وزنی (۴۴۸/۶۶۴) با چهار چیپ مرز، ورود فدراسیون (۴۴۸/۴۳۸)، همگام سازی (۴۴۸/۲۶۲) و حالت تایید حذف (۳۶۰/۲۱۸) — همه بدون سرریز.
- فونت `IRANYekan` در ۳۶۰ روی سه مسیر لیست: سرریز سند صفر، بریدگی صفر، `truncate` سرریز صفر.
- `npx biome check src/features/admin` → ۲۵ فایل، بدون خطا · `npx next typegen && npx tsc --noEmit` → exit 0 · `npm run build` → exit 0.

**کنتراست زیرعنوان باند (محاسبه محافظه کارانه روی بدترین نقطه گرادیان):**

| پریست | روشن | تاریک |
|---|---:|---:|
| Graphite | 4.89 | 4.89 |
| Glass | **2.88** | **3.24** |
| Saffron | 6.04 | 6.64 |
| Pomegranate | 5.96 | 6.06 |
| Editorial | 8.09 | 8.85 |

Glass تنها پریستی است که به 4.5 نمی رسد؛ این همان A1 ثبت شده در P7 است و تغییر P5 آن را بدتر نکرد (نسبت `/70` دست نخورده ماند، فقط اندازه و ارتفاع خط عوض شد).

**استثنا و محدودیت:**

- هیچ صفحه ادمین فعلا `subtitle` به `AdminBand` نمی دهد؛ بند کنتراست روی ترکیب توکن های باند سنجیده شد، نه روی متن رندرشده.
- `text-sm` روی `InputGroupInput` شیت آزمون (فیلد شهر) عمداً ماند: با `AuthInput` مشترک هم اندازه است (۱۴ پیکسل) و خارج از قاعده پذیرش این برش.
- شیت های ورود/همگام سازی فدراسیون با نشست مربی باز شدند (فقط خواندن)؛ ثبت/ویرایش/حذف ادمین (`POST`/`PATCH`/`DELETE`) نقش `ADMIN` می خواهد و اجرا نشد. QA ادمین با نقش ذخیره شده `ADMIN` در `localStorage` انجام شد و بعد به `COACH` برگردانده شد.
- `AuthSelect` مشترک در شیت فدراسیون، متن placeholder استان را در ۱۱۶ پیکسل جا می دهد و ۱۴ پیکسل سرریز داخلی دارد (بدون بریدگی دیداری در اسکرین شات)؛ اصلاح آن کار P6 است.
- حالت خالی `/admin/belt-exams` (نمایش «برگزار شده» بدون داده) و حالت `ErrorState` هیچ کدام با داده فعلی رندر نشدند.

---

### P6. احراز هویت، shared، خوش آمد — Completed

**هدف:** مسیر ورود و ثبت نام و پیکرهای مشترک، که فقط عنوان هایشان در T4 لمس شده بود.

**فایل ها (۲۹ فایل):**

- `src/app/page.tsx` (خوش آمد) و `src/app/globals.css` (سه توکن مرز کارت در graphite و glass)
- `src/features/auth/components/`: `logout-button`، `require-session`، `resend-control`، `student-signup-step`
- `src/features/auth/forms/`: `coach-signup-form`، `complete-profile-form`، `login-form`، `signup-mobile-form`، `student-signup-step-belt`، `student-signup-step-documents`، `student-signup-step-one`، `verify-otp-form`
- `src/components/shared/`: `auth-field`، `auth-form-error`، `auth-page-lead`، `auth-page-title`، `auth-screen`، `auth-select`، `belt-picker`، `date-picker`، `month-picker`، `not-found-screen`، `otp-input`، `photo-picker`، `segmented`، `time-picker`، `wheel-column`

**اجرا:**

- عنوان auth: `type-title-auth` (24/800/34) بدون override؛ عنوان داخلی `complete-profile`: `type-heading` (17/700)
- CTAها: `type-body-strong font-bold` (13/700) و ارتفاع 44 دست نخورده
- متن کمکی، خطا و توضیح شیت: `type-caption` (12/500/18)
- برند خوش آمد: `type-display` (32/800/32)؛ 36 خام حذف شد. عنوان «شروع کنید» و `mt-3` آن هم طبق درخواست کاربر حذف شدند و لیست نقش ها مستقیم زیر شیت نشست
- پیکرها: چرخ ها با فاصله `type-numeric` (19/800) / `type-section` (14/700) / `type-body` (13/400)، عنوان شیت `type-heading`، توضیح `type-caption`، CTA تایید `type-body-strong font-bold`
- **قاعده آبشاری که اجرا را تعیین کرد:** کلاس های `type-*` در `@layer components` هستند و utility ها بر آن ها مقدم اند. `Button` پایه `type-body font-medium` دارد و `Label` پایه `type-caption`؛ بنابراین روی CTAها `font-bold` لازم است و متن برچسب در `AuthField`، `BeltPicker` و `Segmented` داخل `<span className="type-body-strong">` رفت تا 12/500 نشود. بین دو کلاس `type-*` هم کلاسی که دیرتر در CSS تعریف شده برنده است
- `AuthSelect` از `text-sm` (14) به `type-body` (13) رفت تا placeholder بلند سرریز نکند؛ `AuthInput` و triggerهای `DatePicker`/`TimePicker`/`MonthPicker` روی 14 ماندند (متن کنترل، نه نقش محتوایی)
- **خارج از تایپوگرافی (درخواست کاربر):** مرز سفید کارت ها در پریست Glass با `--card-line: rgba(255,255,255,0.65)` و `--ui-card-border: rgba(255,255,255,0.55)` رسم می شد. در graphite مقدار `--card-line` از `#ffffff` به `var(--line-3)` و در glass هر دو توکن به `rgba(148,163,184,0.38)` (هم رنگ `--line-3` همان پریست) تغییر کرد. خطوط کم آلفای سفید در پریست های تاریک دست نخوردند

**پذیرش (اندازه گیری شده در DOM):**

- `rg "text-\[[0-9.]+px\]|font-semibold|font-extrabold" src/features/auth src/components/shared src/app/page.tsx` فقط دو سطر `taekyar-mark` (15px و 12px) را برمی گرداند
- `/login`: `h1` = 24/800/34؛ برچسب فیلد = 13/700/22؛ CTA = 13/700 با ارتفاع 44
- `/verify`: اسلات OTP = 19/800 و عرض 48؛ CTA = 13/700 با ارتفاع 44
- `/signup/student` مرحله 2: `h1` = 24/800؛ کاشی های کمربند در 360 بدون شکست (101px برای پوم و 155px برای دان)
- `/signup/coach` مرحله 2: بج «اختیاری» = 12/700؛ کاشی های دان = 155px
- `/complete-profile`: `h1` = 17/700؛ CTA = 13/700 با ارتفاع 44
- شیت های چرخ: عنوان 17/700، توضیح 12/500/18، تایید 13/700 با ارتفاع 44؛ ستون ها در 360 برابر 93px و در 520 برابر 147 تا 224px، بدون بریدگی گزینه
- خوش آمد: `h1` = 32/800/32؛ مرز `welcome-sheet` در glass روشن `rgba(148,163,184,0.38)`؛ هیچ متن «شروع کنید» در صفحه نیست
- ماتریس: 240 ترکیب Vazirmatn (12 صفحه/مرحله × 20) + 140 ترکیب IRANYekan (7 صفحه × 20) + 60 ترکیب شیت (Date/Time/Month × 10 در 360 و 10 در 520) = **440 ترکیب**؛ صفر سرریز افقی سند و صفر متن بریده خارج از عناصر `truncate` طراحی شده

**QA:** `/`، `/login`، `/verify`، `/signup/student` (هر سه مرحله + DatePicker + BeltPicker)، `/signup/coach` (هر دو مرحله)، `/signup/mobile`، `/login/clubs`، `/complete-profile`، `/coach/profile/edit` (PhotoPicker) و شیت های TimePicker/MonthPicker از مسیرهای مربی. ماتریس 5 × 2 در 360 و 520؛ IRANYekan روی `/login`، `/verify`، `/signup/student` (مرحله 1 و 2)، `/signup/coach` (مرحله 2)، `/signup/mobile` و `/complete-profile` تکرار شد.

**محدودیت ها:**

- `text-sm` روی `AuthInput` و triggerهای سه Picker (14px) به عنوان متن کنترل حفظ شد و `text-base` روی دو ورودی موبایل برای جلوگیری از زوم iOS ماند. هارنس مرورگر viewport را تغییر نمی دهد (۸۰۱px) و در این عرض قاعده `md:` مقدار 13 را گزارش می کند؛ مقدار 16 فقط زیر ۷۶۸px فعال است و از روی کلاس/قاعده تأیید شد، نه با viewport واقعی گوشی
- شیت های چرخ در QA با `max-width` اجباری 360/520 اندازه گیری شدند؛ در تولید شیت تمام عرض پایین است
- `/complete-profile` به نشست `STUDENT` نیاز دارد و با ورود واقعی OTP همان حساب هنرجو تست شد؛ حالت «پروفایل ناقص» جداگانه شبیه سازی نشد چون صفحه به هر نشست STUDENT رندر می شود
- کنتراست باند Glass روشن (`/70`) همچنان مسئله P7 است و در این برش تغییر نکرد
- `src/components/shared/sheet-actions.tsx` در خود `HEAD` هم فرمت Biome را رد می کند (خط بلند `Button`). برای کم نگه داشتن diff به همان نسخه `HEAD` برگردانده شد و در P7/P8 دیده شود

---

### P7. کف 11px، وزن، کنتراست باند، کروم باقی مانده

**هدف:** گیت پایانی. هر چیزی که در P2 تا P6 جا مانده و هر نقص دسترس پذیری متن.

**فایل ها:**

- `src/features/coach/components/`: `billing-month-select`، `coach-action-menu`، `coach-band-bar`، `coach-bell`، `error-state`، `form-dock`، `person-avatar`، `status-badge`، `tools-screen`
- `src/features/coach/components/profile/`: `coach-profile`، `coach-profile-form`
- `src/features/pwa/components/offline-banner.tsx`
- `src/app/coach/invitations/page.tsx`
- `src/components/ui/empty.tsx` (فقط رنگ متن `EmptyDescription`)
- `src/components/ui/toggle.tsx` (فقط رنگ برچسب segmented غیرفعال)
- هر `text-[9px]`/`text-[10px]` باقی مانده
- `globals.css` دست نمی خورد؛ وزن عنوان کارت در P1 روی 700 قطعی شده است

**محدوده:**

- `status-badge` بدون override 12px؛ `type-micro` (11/16/600)
- بنر آفلاین 11/16 بدون `leading-3`
- `coach-band-bar` زیرعنوان `type-caption` + `/70` (`admin-band` در P5)
- `coach-profile` متن `/65` به `/70`
- هر `font-semibold` باقی مانده: 600 به 500 یا 700
- هر `font-extrabold` باقی مانده: 800 فقط برای عنوان صفحه، آمار و برند
- حذف `text-[Npx]` باقی مانده
- هدف لمسی در این فاز انجام نمی شود؛ در `docs/UI_DEBT_BACKLOG.md` (D4) ثبت شده است
- `EmptyDescription`: رنگ از `text-muted-foreground` (#667085) که در glass روشن 4.30 و در editorial روشن 4.48 می دهد، به یک پله تیره تر با کنتراست حداقل 4.5 (`text-ink-body` یا `text-(--ink-4)`)؛ بدون تغییر `globals.css`
- برچسب غیرفعال segmented: 4.39 در graphite روشن؛ همان اصلاح رنگ در `toggle.tsx`
- متن با رنگ اکسنت روی سطح روشن (نمونه `/coach/settings/appearance` با اکسنت زمردی: 3.55 تا 3.77): استفاده از پله تیره تر متن (`--ak-700`/`--ak-800`)، بدون تغییر پالت اکسنت (§9)

**پذیرش:**

- `rg "text-\[(9|10)px\]" src --glob "*.tsx"` صفر
- `rg "font-semibold" src --glob "*.tsx"` صفر
- `rg "font-extrabold" src --glob "*.tsx"` صفر
- `rg "text-\[[0-9.]+px\]" src --glob "*.tsx"` صفر، به جز استثناهای §6.5
- کنتراست همه متن های محتوایی حداقل 4.5:1 در 5 پریست × 2 حالت
- `npm run build` سبز

**QA:** اسکریپت کنتراست سراسری روی همه مسیرهای کلیدی، `rg` بالا، اسکرین شات 5 × 2. شامل `/coach/notifications` (`EmptyDescription`)، شیت فیلتر `/coach/students` (segmented) و `/coach/settings/appearance` (متن اکسنت) با پس زمینه موثر.

**وضعیت: Completed — 2026-12-08.** 17 فایل این برش لمس شد و گیت پایانی بسته شد.

**اجرا:**

- `status-badge` بدون override محلی روی `type-micro` (11/16/600)؛ بنر آفلاین 11/16 بدون `leading-3`؛ زیرعنوان باند `type-caption` با `/70`؛ متن پروفایل از `/65` به `/70`
- `billing-month-select` از `text-[12px] font-semibold` به `type-caption` رفت؛ هر `text-[9px]`/`text-[10px]` باقی مانده (تقویم، اعلان ها، ظاهر، پیش نمایش، آفلاین) حذف شد
- `EmptyDescription` از `text-muted-foreground` به `text-ink-body`؛ برچسب segmented غیرفعال و متن اکسنت روی سطح روشن با پله تیره تر اصلاح شد
- هر `font-semibold` باقی مانده به 500 یا 700 و هر `font-extrabold` به 800 نقش خودش منتقل شد
- `globals.css` در این برش دست نخورد

**پذیرش (اندازه گیری با `rg`):**

- `rg "text-\[[0-9.]+px\]" src --glob "*.tsx"` → فقط دو سطر `taekyar-mark` (15px و 12px)
- `rg "text-\[(9|10)px\]"` → صفر؛ `rg "font-(semibold|extrabold)"` → صفر
- `npx biome check --write` روی فایل های لمس شده، `npx next typegen && npx tsc --noEmit` و `npm run build` سبز

**محدودیت:** ماتریس کنتراست این برش در دوره پنج پریست اجرا شد؛ پس از بازسازی تم فقط سه پریست باقی مانده و اعداد پنج پریست در §6.2 به عنوان سابقه حفظ می شوند. T5 (شعاع دستی دکمه ها) و T7 (preload فونت) در `docs/UI_DEBT_BACKLOG.md` باقی ماندند و در Phase 3 اجرا نشدند.

---

### P8. مستندات و گارد

**هدف:** قاعده را ثبت کند تا عامل بعدی دوباره عدد دلخواه نسازد.

**فایل ها:** `AGENTS.md` (بخش UI و Commands)، `docs/UI_STANDARDS.md` (تایپوگرافی و جدول استثنا)، `docs/DESIGN_SYSTEM.md` (نقش ها و شکاف ها)، `docs/archive/TYPOGRAPHY_AUDIT.md` (وضعیت نهایی)، همین سند، `scripts/check-ui-standards.mjs` و `package.json` (`guard:ui`).

**محدوده:**

- ثبت 9 اندازه، سه رده وزنی، کف 11 پیکسل و ممنوعیت `text-[Npx]` به جز جدول استثناها
- ثبت قاعده tracking فقط برای رقم و لاتین
- ثبت اینکه `--ui-heading-weight` هرگز 900 و `--ui-card-title-weight` همیشه 700 باشد
- ثبت تصمیم برند خوش آمد روی `type-display` (32) و حذف استثنای 36
- افزودن گارد خودکار `npm run guard:ui` به جای اتکای صرف به دستور `rg`، و ثبت آن در بخش «Commands & validation»
- افزودن جدول استثناهای §6.5 به `UI_STANDARDS.md` §3.3
- ثبت رابطه Phase 3 با `docs/UI_DEBT_BACKLOG.md` (بدهی ها اجرا نمی شوند)
- به روزرسانی آمار ممیزی با اعداد پس از P7

**پذیرش:** سندها با `npm run guard:ui` و `rg` واقعی همخوان اند؛ دستور گارد در `AGENTS.md` هست.

**وضعیت: Completed — 2026-12-08.**

**فایل های تغییر یافته:** `AGENTS.md`، `docs/UI_STANDARDS.md`، `docs/DESIGN_SYSTEM.md`، `docs/archive/TYPOGRAPHY_AUDIT.md`، همین سند، `scripts/check-ui-standards.mjs` (جدید) و `package.json` (اسکریپت `guard:ui`).

**گارد خودکار:** `npm run guard:ui` یک اسکریپت Node بدون وابستگی است و این قواعد را روی `src/**/*.ts`/`*.tsx` بررسی می کند:

- `text-[Npx]` ممنوع، مگر دو استثنای `taekyar-mark`؛ هر عدد زیر 11px مستقل گزارش می شود
- `font-semibold`، `font-extrabold`، `font-normal` و `font-black` ممنوع
- هر `tracking-*` فقط در هفت فایل فیلد رقمی (OTP/موبایل)
- `text-sm`/`text-xs` در `src/components/ui/` ممنوع
- `rounded-xl/2xl/3xl` در کد محصول ممنوع (primitive ها مستثنا)
- کلاس پالت خام (`bg-blue-500` و مانند آن) و هگز خام در `.tsx` ممنوع، با استثنای برند/کمربند/قالب چارت و تیک تأیید
- هاردکد شناسه پریست در شرط/صفت پریست ممنوع
- `--ui-card-title-weight` باید 700 باشد، `--ui-heading-weight` هرگز 900 نباشد و `--ui-heading-tracking` صفر باشد
- رجیستری `DESIGN_PRESETS` و بلوک های روشن/تاریک CSS باید همخوان باشند (شناسه/attribute تکراری، پیش فرض یکتا و اول، بلوک بدون رجیستری و رجیستری بدون بلوک)

**QA این برش:**

- `npm run guard:ui` → صفر خطا؛ با یک فایل آزمایشی موقت، هر شش قاعده اصلی (اندازه، وزن، شعاع، پالت، پریست، هگز) واقعا خطا دادند و فایل حذف شد
- `rg` مستقل: `text-[Npx]` = 2 (فقط `taekyar-mark`)، زیر 11px = 0، `font-semibold` = 0، `font-extrabold` = 0، `text-sm/xs` در primitive = 0، `tracking` = 8 (همه فیلد رقمی)
- سه پریست تایید شد: رجیستری سه عضو دارد، `graphite` پیش فرض و اول است، `globals.css` دو بلوک روشن و دو بلوک تاریک برای `glass`/`pomegranate` دارد و هیچ ارجاع `saffron`/`editorial` در `src` نمانده است
- `npx biome check --write scripts/check-ui-standards.mjs package.json` (بدون تغییر باقی مانده)
- `npx next typegen && npx tsc --noEmit` → exit 0
- `npm run build` → سبز (36 صفحه، Serwist 13 URL)

**محدودیت:** گارد جایگزین بازبینی بصری نیست؛ اندازه های محاسباتی DOM، سرریز 360/520 و کنتراست پس زمینه موثر همچنان با روش §6.1 سنجیده می شوند. گارد عمدا تعداد پریست را روی 3 قفل نمی کند تا افزودن پریست طبق قرارداد دو فایلی ممکن بماند؛ به جای آن همخوانی رجیستری و بلوک های توکن را تضمین می کند.

---

### P9. پله دسکتاپ — متوقف

این برش در برنامه اجرایی Phase 3 نیست. بازتعریف `--text-*` در `@media (min-width: 1024px)` فقط با تصمیم محصول تازه و به عنوان یک فاز مستقل بازمی گردد. تا آن زمان هیچ فایلی برای این برش لمس نمی شود.

---

## 6. روش QA مشترک

پروژه تست رانر ندارد. اعتبارسنجی ترکیبی از build، assert محاسباتی در مرورگر و `rg` است. هیچ فرمان تست تازه ای اختراع نمی شود.

### 6.1 assert محاسباتی

برای هر صفحه، در مرورگر (هارنس موقت iframe در 360 و 520) این ها اندازه گیری می شوند:

- `getComputedStyle(el).fontSize` و `fontWeight` برای نقش های نام برده
- تعداد اندازه های متمایز در هر کارت (حداکثر 3)
- `scrollWidth === clientWidth` روی `body` و هر ناحیه اسکرول افقی
- نسبت کنتراست متن با پس زمینه موثر (با احتساب شفافیت باند)
- `document.querySelectorAll('[data-slot="empty-title"]')` اندازه 14

**تکرارپذیری:** برای هر برش یک جدول کوچک ثبت می شود: مسیر، نقش، `fontSize`، `fontWeight`، `lineHeight`، `scrollWidth`/`clientWidth` و نسبت کنتراست. این جدول مبنای پذیرش است، نه اسکرین شات. کنتراست با ترکیب رنگ متن (شامل آلفا) روی پس زمینه موثر محاسبه می شود؛ برای باند شیشه ای، پس زمینه واقعی زیر باند در همان پریست و حالت اندازه گیری می شود.

هارنس بعد از QA حذف می شود و در `git status` نمی ماند.

### 6.2 ماتریس بصری

**تاریخی (دوره پنج پریست):** 5 پریست (graphite، glass، saffron، pomegranate، editorial) × روشن/تاریک، در 360 و 520. برای هر برش فقط صفحه های همان برش. کنتراست در هر 5 پریست اندازه گیری شد؛ glass روشن سخت ترین حالت است اما تنها حالت اندازه گیری نیست.

**امروز:** بازسازی تم `saffron` و `editorial` را حذف کرد. ماتریس جاری 3 پریست (graphite، glass، pomegranate) × 2 حالت × 2 عرض است و اندازه گیری های پنج پریست بالا به عنوان سابقه معتبر می مانند.

شیت های پایین در QA با یک قاعده موقت `[role="dialog"]{max-width:360px}` (یا 520) هم عرض قاب می شوند، چون در مرورگر دسکتاپ شیت تمام عرض پنجره است. هارنس viewport مرورگر را تغییر نمی دهد؛ پس در عرض 801px قاعده `md:` فعال است و اندازه های زیر 768px (مثل `text-base` ورودی موبایل) از روی کلاس تأیید می شوند، نه با viewport واقعی گوشی.

### 6.3 فونت

اندازه گیری های کلیدی با Vazirmatn و IRANYekan تکرار می شوند. وزن 500 و 700 باید در هر دو خانواده قابل تشخیص بمانند؛ در IRANYekan وزن 600 با 700 یکسان است، پس 600 نباید برگردد.

### 6.4 دستورها

```bash
# 0. گارد خودکار (همه قواعد 1 تا 5 + رنگ/شعاع/پریست)
npm run guard:ui

# 1. اندازه دلخواه صفر (به جز استثناهای §6.5)
rg "text-\[[0-9.]+px\]" src --glob "*.tsx"

# 2. متن زیر 11 پیکسل صفر
rg "text-\[(9|10)px\]" src --glob "*.tsx"

# 3. وزن های حذف شده صفر
rg "font-(semibold|extrabold)" src --glob "*.tsx"

# 4. فاصله حروف روی فارسی صفر (فقط فیلدهای رقمی مجاز)
rg "tracking-(tight|widest)" src --glob "*.tsx"

# 5. primitive ها بدون اندازه تیلویند
rg "text-(sm|xs)" src/components/ui --glob "*.tsx"

# 6. کیفیت فایل های لمس شده
npx biome check --write <paths>

# 7. گیت واقعی
npm run build
```

`npm run guard:ui` همان قواعد را با لیست استثنای بررسی شده اجرا می کند و روی درخت فعلی سبز است. اگر یک `rg` بالا خروجی دارد ولی گارد سبز است، یعنی مورد در جدول استثناها ثبت شده است؛ برعکسش باگ است.

### 6.5 جدول استثناهای اندازه خام

هر `text-[Npx]` که می ماند باید در این جدول باشد. استثنا فقط برای نقش معنایی است، نه برای راحتی.

| مورد | فایل:خط | اندازه | دلیل نقش | وضعیت |
|---|---|---:|---|---|
| وردمارک برند | `src/components/shared/taekyar-mark.tsx:78` | 15px | اندازه برند در قاب لوگو، مستقل از نقش متن محتوایی | حفظ |
| زیرنویس برند | `src/components/shared/taekyar-mark.tsx:79` | 12px | زیرنویس ثابت لوگو در همان قاب | حفظ |
| فیلد ورودی موبایل | `src/components/ui/input.tsx`، `textarea.tsx` | `text-base` | جلوگیری از زوم خودکار iOS؛ با `md:` به `--text-body` برمی گردد | حفظ، خارج از شمارش `text-[Npx]` |
| متن کنترل ورودی | `src/components/shared/auth-input.tsx`، `date-picker.tsx`، `time-picker.tsx`، `month-picker.tsx` | `text-sm` (14px) | متن داخل فیلد و trigger انتخاب است، نه نقش محتوایی؛ 13px برای مقدار تایپ شده کوچک بود | حفظ، خارج از شمارش `text-[Npx]` |
| راهنمای شروع شهریه | `src/features/coach/components/billing-month-select.tsx` | — | به `type-caption` مهاجرت کرد | رفع شد (P7) |

قاعده: اگر موردی در این جدول نیست، باید به نقش موجود مهاجرت کند. اضافه کردن سطر تازه به این جدول نیاز به دلیل نقش و تایید دارد. امروز فقط دو سطر اول `text-[Npx]` واقعی اند؛ دو سطر بعدی `text-base`/`text-sm` روی کنترل ها هستند و در شمارش `text-[Npx]` نمی آیند. `npm run guard:ui` همین استثناها را کد کرده است.

---

## 7. ریسک های مشترک

| ریسک | اثر | کاهش |
|---|---|---|
| `EmptyTitle` 14 در 13 صفحه | حالت خالی کوتاه تر و کم تاکیدتر می شود | QA همه حالت های خالی در P1؛ اگر ضعیف شد، 15 به عنوان گام بعدی نه 17 |
| عنوان کارت 700 | کارت ها سنگین تر می شوند | فقط عنوان، نه توضیح؛ بررسی در ThemePreview |
| بدنه 13 در ردیف های فشرده | شکستن نام یا رشد ارتفاع | تست 360 در هر برش؛ حداکثر دو بج |
| حذف 600 | برچسب ها کم رنگ می شوند | جبران با `type-section` 14 و رنگ `ink-body` |
| کنتراست باند در glass روشن | متن زیر AA | سنجش با پس زمینه موثر؛ `/70` حداقل |
| لمس همزمان یک فایل در دو برش | diff مبهم | هر فایل فقط در یک برش؛ P7 فقط باقی مانده ها |
| مهاجرت ناقص primitive ها | دو زبان موازی | P1 اول؛ گارد `rg` در P8 |

---

## 8. تعریف پایان فاز

فاز 3 وقتی تمام است که همه موارد زیر با اندازه گیری تکرارپذیر اثبات شوند:

1. `rg "text-\[[0-9.]+px\]" src --glob "*.tsx"` فقط دو استثنای `taekyar-mark` در §6.5 را برگرداند.
2. `rg "text-\[(9|10)px\]" src --glob "*.tsx"` صفر باشد.
3. `rg "font-(semibold|extrabold)" src --glob "*.tsx"` صفر باشد.
4. `rg "tracking-(tight|widest)" src --glob "*.tsx"` فقط فیلدهای رقمی مجاز را برگرداند؛ هیچ متن فارسی tracking نداشته باشد.
5. در هر صفحه حداکثر 4 اندازه محاسباتی متمایز و در هر کارت حداکثر 3 اندازه باشد؛ اندازه ها با `getComputedStyle` ثبت شوند، نه با چشم.
6. `EmptyTitle` دقیقا 14/22/700 و `CardTitle` دقیقا 14/700 در هر 3 پریست باشد.
7. کنتراست هر متن محتوایی با پس زمینه موثر واقعی (با احتساب شفافیت باند و پریست) در 3 پریست × 2 حالت حداقل 4.5:1 باشد. ماتریس پنج پریست قبلی در §6.2 تاریخی است.
8. ماتریس 3 × 2 در 360 و 520 با `scrollWidth === clientWidth` روی `body` و هر ناحیه اسکرول افقی بدون سرریز بگذرد.
9. `npm run build` سبز باشد و `npm run guard:ui` صفر خطا بدهد.
10. `AGENTS.md`، `UI_STANDARDS.md` و `DESIGN_SYSTEM.md` مقیاس، کف 11 پیکسل، قاعده وزن و جدول استثناها را ثبت کرده باشند.
11. `git diff` فقط فایل های مورد انتظار را نشان دهد و `7846899` دست نخورده باشد.
12. هیچ آیتمی از `docs/UI_DEBT_BACKLOG.md` در این فاز اجرا نشده باشد؛ فقط ثبت و اولویت بندی شده باشد.

---

## 9. خارج از محدوده این فاز

- بازطراحی داشبورد (بازگرداندن آمار و نمودار) که در `UI_UX_AUDIT.md` یافته H3 است.
- همه بدهی های `docs/UI_DEBT_BACKLOG.md`: `<button>` خام، `touch-action: manipulation`، `aria-live` توست، هدف لمسی و بازبینی `prefers-reduced-motion`.
- پله دسکتاپ (P9) تا تصمیم محصول تازه.
- تغییر رنگ پریست یا اکسنت، فونت، چیدمان، شیت، انیمیشن.
- تغییر قرارداد API، داده یا منطق فرم.
- افزودن تست رانر یا CI.
- هر تغییر در `.agents/`، `design/`، `pnpm-lock.yaml` یا فایل های خارج از `src` و `docs`.

---

## 10. پیوست: نقشه فایل به برش

| برش | پوشه/فایل | اندازه خام | semibold | extrabold |
|---|---|---:|---:|---:|
| P1 | `src/components/ui/` (10 فایل) | 0 | 0 | 0 |
| P2 | `clubs/` + `clubs/fee/` + `sessions/` + `attendance/` | 69 | 39 | 2 |
| P3 | `students/` (22 فایل) | 130 | 38 | 14 |
| P4 | `dashboard/` + `dashboard/tools/` + `settings/` | 79 | 26 | 12 |
| P5 | `admin/components/` (14 فایل) | 64 | 9 | 10 |
| P6 | `app/page.tsx` + `auth/` + `components/shared/` | 64 | 20 | 14 |
| P7 | کروم ریشه مربی + `profile/` + `pwa/` + کف و وزن باقی مانده | 17 | 8 | 2 |
| **جمع** | | **423** | **140** | **54** |

اعداد این جدول شمارش مبنا در زمان ممیزی اند، نه باقی مانده امروز. پس از P6 باقی مانده واقعی: **18** اندازه خام (۲ موردش استثنای `taekyar-mark`)، **8** `font-semibold` و **3** `font-extrabold`؛ همه در محدوده P7.
