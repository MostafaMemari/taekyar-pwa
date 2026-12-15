# ممیزی رابط کاربری و تجربه کاربری

> **سند آرشیوی:** این ممیزی پیش از بازسازی تم است و برای حفظ سابقه نگه داشته شده. بعضی مسیرهای داخل آن در آن زمان وجود داشتند و امروز تغییر کرده یا حذف شده اند؛ بدهی های باز در docs/UI_DEBT_BACKLOG.md ثبت شده اند.

ممیزی فقط خواندنی. هیچ فایل اجرایی، کامپوننت یا توکنی تغییر نکرد. هر یافته به فایل و خط واقعی ارجاع دارد.

- تاریخ: 1405 (دسامبر 2026)
- شاخه: `feat/theme-system` روی `80fa2a9`
- محدوده: `src/app/globals.css`، `src/lib/theme.ts`، `src/lib/theme-store.ts`، `src/components/ui/`، `src/components/shared/`، `src/features/{auth,coach,admin,pwa}/`، 42 مسیر `page.tsx`
- ابزار خوانده شده: 8 مهارت طراحی + `shadcn` + `vercel-react-best-practices`

---

## 1. ماتریس مهارت ها

| مهارت | مسئولیت واقعی | همپوشانی | مرجعیت در این پروژه | مکمل | اولویت تعارض |
|---|---|---|---|---|---|
| `impeccable` | جهت طراحی، نقد، بلوغ بصری، مستندسازی سیستم | با unslop و anti-ui-slop | مرجع «قضاوت طراحی»؛ نه نوشتن کد | `make-interfaces-feel-better` | 4 |
| `web-design-guidelines` | قواعد هنجاری دسترس پذیری و UX (Vercel WIG) | با بخش a11y بقیه | **مرجع نهایی a11y**؛ خروجی `file:line` | — | 2 |
| `anti-ui-slop` | جلوگیری از UI عمومی، قرارداد طراحی، پوشش حالت ها، فینیش گیت | با impeccable | مرجع «حالت ها و اختصاصی بودن» | `impeccable` | 4 |
| `make-interfaces-feel-better` | میکروکرافت: سایه، تراز نوری، مهارت انیمیشن، `tabular-nums` | با unslop | مرجع جزئیات؛ تابع توکن های پروژه | `impeccable` | 5 |
| `ui-ux-pro-max` | پایگاه داده سبک/پالت/فونت/آیکون/UX | با design-system | فقط مرجع؛ پیش فرض هایش (Phosphor، اپ موبایل) با پروژه تعارض دارد | `design-system` | 6 |
| `ui-styling` | الگوهای shadcn/Tailwind | با shadcn | مرجع عمومی؛ می گوید shadcn روی Radix، در حالی که پروژه Base UI است | `shadcn` | 6 |
| `unslop` | حذف نشانه های UI ماشینی، جهت بصری، «یک عنصر روشن» | با impeccable | مکمل نقد بصری؛ نباید هویت موجود را عوض کند | `impeccable` | 5 |
| `design-system` | معماری سه لایه توکن، مشخصات کامپوننت | با ui-ux-pro-max | **مرجع تاکسونومی توکن** | `ui-styling` | 3 |
| `shadcn` | حقیقت کتابخانه کامپوننت پروژه (Base UI، Nova، preset) | با ui-styling | **مرجع پیاده سازی کامپوننت** | `design-system` | 3 |
| `vercel-react-best-practices` | کارایی React/Next | کم | مرجع کد، نه طراحی | — | 6 |

اولویت تعارض از بالا به پایین: `AGENTS.md` ← a11y (`web-design-guidelines`) ← `shadcn` + `design-system` ← `impeccable` + `anti-ui-slop` ← `unslop` + `make-interfaces-feel-better` ← `ui-ux-pro-max` + `ui-styling` + `vercel-react`.

نتیجه: هیچ مهارتی حذف یا تغییر نکرد. جایی که مهارت با پروژه تعارض داشت (آیکون Phosphor، shadcn روی Radix، پیشنهاد تغییر هویت)، حکم پروژه مقدم است.

---

## 2. خلاصه یافته ها

| شدت | تعداد | موضوع |
|---|---|---|
| بحرانی | 0 | — |
| بالا | 3 | کنتراست CTA برند، داک ثابت داخل انیمیشن ورود، سلسله مراتب داشبورد |
| متوسط | 12 | کنتراست بج وضعیت، دارک، مقیاس تایپ، ریزنویسی، تون رنگی خودسر، هدف لمسی 18px، کپی هدر، کپی خالی، دکمه بازگشت auth، شیت/آلرت RTL، ناوبری سه گانه، `aria-current` ادمین |
| پایین | 9 | تکرار `PAGE_ENTER`، شعاع تحمیلی دکمه، پالس بدون `motion-safe`، skip link، `metadataBase`، preload فونت، کارت داخل کارت، سواچ 2px، درفت نسخه در AGENTS |

**وضعیت رفع:** فاز 1 → H2، M9، M10 و پالس بدون `motion-safe`. فاز 2 → H1، M1، M2 (جدول قبل/بعد در `DESIGN_SYSTEM.md` §4). فاز 2.1 → ادامه H1: role card، چیپ ها، بج ها و آیکون های انتخاب شده (همان جدول). فاز 2.2 → hover دکمه default و چهار چیپ باقی مانده. باقی موارد باز است.

---

## 3. یافته های بالا

### H1. کنتراست CTA اصلی به اکسنت انتخابی وابسته است
`Button` واریانت `brand` متن `text-white` را روی `--ui-brand-bg` می گذارد (`src/components/ui/button.tsx:12`). مقدار پایه `--ak-600` است (`globals.css:259`) و در پریست glass گرادیان `--ak-400`→`--ak-600` (`globals.css:360`). نسبت واقعی سفید روی پله 600:

| اکسنت | نسبت | حکم برای متن 12px |
|---|---|---|
| crimson | 4.70 | مرزی/قبول |
| blue | 5.17 | قبول |
| emerald | 3.77 | رد |
| orange | 3.56 | رد |
| gold | 3.19 | رد |

همین ترکیب در `page.tsx:64` (`text-white` روی `role-card-hero`) هم تکرار می شود. هر CTA اصلی در اکسنت های روشن WCAG AA را رد می کند.
**اصلاح انجام شده:** جوهر برند در همه اکسنت ها سفید ماند و برای orange/gold/emerald پله باند به `--ak-700`/`--ak-800` رفت (فاز 2 و 2.1).

### H2. داک ثابت داخل `<main>` انیمیت شده
قاعده مستند در `AGENTS.md` (بخش Gotchas): انیمیشن ورود روی `<main>` که فرزند `fixed` دارد، داک را هنگام ورود جابه جا می کند. سه مسیر این را نقض می کنند:

| مسیر | انیمیشن | داک |
|---|---|---|
| `src/app/coach/students/new/page.tsx:8` | `motion-safe:animate-in` روی `main` | `student-form.tsx:125` → `FormDock` |
| `src/app/coach/students/invite/page.tsx:8` | همان | `invite-form.tsx:174` → `ActionDock` |
| `src/app/coach/sessions/[id]/attendance/page.tsx:11` | همان | `attendance-form.tsx:177` → `ActionDock` |

`ActionDock` با `position: fixed` کار می کند (`action-dock.tsx:13`). در طول 300 میلی ثانیه ورود، داک نسبت به والد ترنسفورم شده لنگر می اندازد و پایین/جابه جا دیده می شود.
**اصلاح:** انتقال `PAGE_ENTER` از `<main>` به بلوک های داخلی (همان الگوی دایرکتوری ها).

### H3. داشبورد مربی سلسله مراتب اطلاعاتی خود را از دست داده
مرجع `design/reference/coach/COA-001-dashboard.html` این بخش ها را دارد: سلام + آمار (تعداد هنرجو، کلاس امروز) (خط 61-75)، نمودار حضور هفته (خط 93-97)، ابزارهای مربی (خط 138)، دعوت نامه های در انتظار (خط 163)، کلاس ها (خط 190)، آزمون های پیش رو (خط 258).

پیاده سازی فعلی: هدر + یک گرید 9 تایی + «کلاس های امروز» (`src/app/coach/page.tsx:11-16`). آمار، نمودار، دعوت نامه ها و آزمون های پیش رو حذف شده اند. نتیجه: صفحه اول به یک لانچر ناوبری تبدیل شده که با تب بار (`coach-tab-bar.tsx:9-15`) همپوشانی دارد و هیچ پاسخ فوری به «وضعیت امروز من چیست؟» نمی دهد.
**اصلاح:** بازگرداندن 2-3 آمار کلیدی و نمودار حضور به بالای گرید، و کاهش گرید به 4-6 اقدام واقعی.

---

## 4. یافته های متوسط

### M1. کنتراست بج وضعیت success و info
`StatusBadge` متن 12px روی پس زمینه soft می گذارد (`status-badge.tsx:8-11`). نسبت ها: `success` 3.77، `info` 4.10، `warning` 5.02، `danger` 4.83 (روشن). دارک سالم است (5.97 تا 9.89).
**اصلاح:** تیره تر کردن `--st-green`/`--st-sky` روشن یا استفاده از جوهر تیره برای این دو tone.

### M2. `--ink-6` روی surface-2 در دارک
`globals.css:642` مقدار `#7f8aa0` را می دهد که روی `--surface-2` دارک (`#202633`) نسبت 4.36 دارد. `text-ink-subtle` (نگاشت به `--ink-6`، `globals.css:120`) 237 بار مصرف شده و اغلب 11px است.
**اصلاح:** یک پله روشن تر برای دارک یا استفاده از `--ink-5` روی سطوح بالاتر.

### M3. مقیاس تایپوگرافی وجود ندارد
هیچ `--text-*` در `@theme inline` (`globals.css:71-135`) تعریف نشده. در عوض 466 کلاس `text-[12px]`، 71 تا `13px`، 58 تا `11px`، 24 تا `14px`، 16 تا `10px`، 12 تا `15px`، 2 تا `9px` در `src/**/*.tsx`. اندازه بدنه عملا 12px است ولی به توکن تبدیل نشده، پس تغییر سراسری خوانایی ممکن نیست.
**اصلاح:** تعریف `--text-body`, `--text-caption`, `--text-title` و مهاجرت تدریجی.

### M4. متن 10px و 9px
`students-list-item.tsx:72-81` و `student-quick-sheet.tsx:228+` بج 12px را به `text-[10px]` بازنویسی می کنند؛ `students-filters-sheet.tsx:133` شمارنده 9px دارد. برای فارسی در موبایل زیر 11px خوانا نیست.
**اصلاح:** کف 11px و حذف override اندازه بج.

### M5. رنگ تایل های داشبورد معنای واحد ندارد
`dashboard-quick-grid.tsx:28-38` به 9 تایل پنج tone می دهد: هنرجویان `danger`، باشگاه `brand`، کلاس `warning`، حضور `info`، شهریه `success`، غیبت `info`، آزمون `brand`، ابزار `info`، پروفایل `warning`. رنگ هیچ اطلاعاتی حمل نمی کند و توجه را از وضعیت واقعی می گیرد. الگوی مشابه در `tools-screen.tsx:16-19` و `admin-home.tsx:17-45`.
**اصلاح:** tone فقط برای وضعیت (شهریه معوق، بیمه منقضی)؛ بقیه neutral یا brand.

### M6. هدف لمسی سواچ های تم 18px
`theme-switch.tsx:39` دکمه های `size-[18px]` بدون padding است. حداقل WCAG 2.5.8 برابر 24×24 است. این کنترل روی صفحه خوش آمد (`page.tsx:35`) در دسترس همه است.
**اصلاح:** افزایش ناحیه لمس به 24px یا 32px با `padding`/`size`.

### M7. `AdminBand` کپی `CoachBandBar` است
`admin-band.tsx:21-53` تقریبا خط به خط `coach-band-bar.tsx:25-63` است (همان `size-11 band-control`، همان `page-title`، همان `text-white/70`). تفاوت: زنگ و عنوان اختیاری. دو نسخه با گذشت زمان واگرا می شوند.
**اصلاح:** یکی کردن با prop اختیاری برای زنگ.

### M8. حالت خالی تکراری و ناهمگون
15 بلوک `Empty` در 13 فایل (`sessions-directory.tsx:181,224`، `admin/*-screen.tsx`، `exams-screen.tsx:145`، `attendance/attendance-directory.tsx`، `~offline/page.tsx:11`، `students-list.tsx`). اندازه تیتر 14 یا 15px، پدینگ 4 یا 6، و اکشن «پاک کردن فیلتر» فقط در بعضی (`sessions-directory.tsx:234`) وجود دارد؛ صفحات ادمین اکشن ریست ندارند.
**اصلاح:** یک `EmptyState` مشترک با اکشن اختیاری.

### M9. دکمه بازگشت `AuthScreen` می تواند کاربر را از اپ بیرون ببرد
`auth-screen.tsx:34-37` از `window.history.length > 1` و `router.back()` استفاده می کند. helper پروژه (`features/auth/leave-signup.ts` → `backToPreviousPage`) با Navigation API فقط وقتی برمی گردد که ورودی قبلی same-origin باشد و وگرنه fallback می دهد. این صفحه از آن استفاده نمی کند.
**اصلاح:** استفاده از helper مشترک.

### M10. شیت بستن با برچسب انگلیسی و موقعیت فیزیکی
`ui/sheet.tsx:64-68`: دکمه بستن `absolute top-3 right-3` و `sr-only` آن «Close» است. در اپ فارسی، صفحه خوان «Close» می شنود؛ `right` هم فیزیکی است و با منطق RTL پروژه همخوان نیست.
**اصلاح:** «بستن» و `end-3`.

### M11. آلرت و کمبوباکس با کلاس فیزیکی (باگ نهفته RTL)
`ui/alert.tsx:6` مقدار `text-left` و `pr-18` را سخت می کند و `AlertAction` (`:51`) `right-2` دارد. همه مصرف های فعلی `text-start` می گذارند (`error-state.tsx:18`، `session-report.tsx:105`، `student-belt-form.tsx:308`، `attendance-marker.tsx:178`)، بنابراین امروز شکسته نیست، اما اولین مصرف بدون override در RTL چپ چین می شود. `ui/combobox.tsx:119,126` هم با override در `coach-select-field.tsx:29` جبران شده.
**اصلاح:** اصلاح primitive در کامیت مستقل.

### M12. سه تعریف مستقل از ناوبری و `aria-current` همیشگی در ادمین
`coach-tab-bar.tsx:9-15` (5 تب)، `dashboard-quick-grid.tsx:28-38` (9 تایل)، `theme-preview.tsx:23-28` (4 آیتم). افزودن/تغییر یک مقصد باید در سه جا انجام شود. علاوه بر این، `src/app/admin/layout.tsx` یک تب تک با `aria-current="page"` همیشگی دارد که در زیرصفحه ها (`/admin/belts`) هم صفحه جاری اعلام می شود.
**اصلاح:** یک منبع داده ناوبری و محاسبه `aria-current` از pathname.

---

## 5. یافته های پایین

| # | یافته | شواهد | یادداشت |
|---|---|---|---|
| L1 | رشته `PAGE_ENTER` در 7 صفحه دستی تکرار شده | `coach/page.tsx:10`، `coach/exams/page.tsx:7`، `coach/invitations/page.tsx:11`، `coach/students/new/page.tsx:8`، `coach/students/invite/page.tsx:8`، `coach/students/absences/page.tsx:7`، `sessions/[id]/attendance/page.tsx:11` | استفاده از ثابت مشترک |
| L2 | 153 دکمه `rounded-(--ui-control-radius)` را تحمیل می کنند | `login-form.tsx:99-102` و 151 مورد دیگر | pill پریست pomegranate را می شکنند |
| L3 | `Skeleton` بدون `motion-safe` پالس می زند | `ui/skeleton.tsx:4` | برای کاهش حرکت احترام نمی گذارد |
| L4 | skip link ندارد | `src/app/layout.tsx:45-56` | برای دسکتاپ/کیبورد |
| L5 | `metadataBase` ست نشده | `layout.tsx:11-34` | تصاویر OG نسبی |
| L6 | فونت پیش بارگذاری نمی شود | `globals.css:7-52`، بدون `preload` | FOUT در اولین بازدید |
| L7 | کارت داخل کارت برای خطا | `dashboard-today-classes.tsx:54` و `exams-screen.tsx:136` | `ErrorState` خودش `Alert` کارتی است |
| L8 | سواچ لجند چارت `rounded-[2px]` | `chart.tsx:186,254`، `student-attendance-trend.tsx:67` | فقط سواچ، مجاز |
| L9 | درفت نسخه در مستندات | `AGENTS.md` می گفت Next 16.4.2، `package.json:22` می گوید 16.4.6 | رفع شد (AGENTS به 16.4.6 به روز شد) |

---

## 6. پاسخ به پرسش های کیفیت طراحی

| پرسش | پاسخ | شواهد |
|---|---|---|
| کارت زدگی (over-cardification)؟ | **بله، موضعی.** صفحات دیتیل باشگاه/هنرجو 2-5 کارت در یک صفحه دارند که بیشترشان بخش های واقعی اند. مشکل اصلی کارت داخل کارت در حالت خطا و در داشبورد است، نه تعداد کارت. | `student-belt-form.tsx` 5 کارت، `theme-preview.tsx` 8، `dashboard-today-classes.tsx:54` |
| کامپوننت تکراری؟ | **بله.** `AdminBand`≈`CoachBandBar`، 15 بلوک خالی، 2 کپی از سرچ چسبان، 3 تعریف ناوبری، `FormDock`≈`SheetActions`. | بخش 4 سند کامپوننت ها |
| فاصله ناهمگون؟ | **نه در حد مسئله.** مقیاس Tailwind رعایت شده؛ فقط 2 مقدار پیکسلی دستی (`2px`, `3px`) و اندازه های تایپ ناهمگون (9 تا 15px). | `src/**/*.tsx` |
| هویت هر صفحه یکدست؟ | **بله.** دایرکتوری ها الگوی `CoachBand` + `CoachSheet` + کپسول سرچ + فیلتر URL را دقیقا تکرار می کنند. تنها واگرایی: `AdminBand` و صفحات ادمین. | `students-directory.tsx`، `sessions-directory.tsx`، `clubs-directory.tsx` |
| سلسله مراتب داشبورد؟ | **خیر.** آمار و نمودار مرجع حذف شده و گرید 9 تایی جای آن را گرفته؛ صفحه شبیه لانچر است نه داشبورد. | H3 |
| عناصر تزئینی بر کاربرد غلبه کرده اند؟ | **موضعی.** tone های خودسر 9 تایل داشبورد و 5 پریست بصری روی یک محصول. خود سیستم پریست خوب مهار شده (توکن، نه کلاس خام) ولی رنگ تایل ها اطلاعات را رقیق می کند. | M5 |

---

## 7. صفحه به صفحه

| صفحه | وضعیت | یافته ها |
|---|---|---|
| `/` خوش آمد | خوب | `ThemeSwitch` هدف 18px (M6)؛ CTA سفید روی برند (H1)؛ هیرو تصویری با `alt` و `priority` |
| `/login` | خوب | بدون هدر مطابق SHR-002؛ خطای فرم `role="alert"` |
| `/verify` | خوب | OTP با `one-time-code` و `aria-label`؛ شمارش معکوس |
| `/signup/student`، `/signup/coach` | خوب | stepper سمنتیک؛ بازگشت با helper مشترک در فرم ها، ولی `AuthScreen` هدر از helper قدیمی استفاده می کند (M9) |
| `/complete-profile` | خوب | کارت تک؛ دکمه بازگشت `aria-label` دارد |
| `/coach` داشبورد | نیازمند کار | H3، M5، L7 |
| `/coach/students` | خوب | سرچ چسبان، فیلتر URL، اسکلتون، خالی با ریست؛ بج 10px (M4)؛ کپی منطق (M12) |
| `/coach/students/[id]` | خوب | باند + تب segmented + پنل ها؛ 5 کارت در فرم کمربند |
| `/coach/clubs` و دیتیل | خوب | الگوی دایرکتوری یکدست، فیلدهای شهریه با پنجره ماه |
| `/coach/sessions` و دیتیل | خوب | همان الگوی هنرجویان؛ گزارش حضور با چارت (recharts) |
| `/coach/attendance` | خوب | همان الگو؛ خالی تک |
| `/coach/settings/appearance` | خوب | `ThemePreview` از کامپوننت های واقعی (نقطه قوت)؛ 5 پریست با `aria-pressed` |
| `/coach/notifications` | خوب | فیلتر سمت کلاینت؛ خالی تکراری |
| `/admin/*` | نیازمند کار | `AdminBand` تکراری؛ خالی بدون ریست؛ تب بار تک با `aria-current` همیشگی |
| `/~offline` | خوب | استاتیک، بدون API، دکمه تلاش دوباره |

---

## 8. موبایل و دسکتاپ

- قالب روی `--app-max-width: 520px` قفل است و `app-frame` روی دسکتاپ با `--app-outer-bg` قاب گوشی می سازد. هیچ بریک پوینت واکنش گرا در کد محصول نیست (`sm:`/`md:`/`lg:`/`xl:` = 0 مورد در `features/`, `components/shared/`, `app/`). این تصمیم PWA است، نه باگ، ولی یعنی تجربه دسکتاپ همان گوشی وسط صفحه است.
- ایمنی ناحیه ها: 34 استفاده از `env(safe-area-inset-*)` روی پدینگ بالا/پایین.
- داک ها با `--dock-fab`/`--dock-action` و `data-tabbar="off"` تنظیم می شوند، ولی پدینگ پایین لیست ها (`pb-44`) با پنهان شدن تب بار کم نمی شود (شکاف شناخته شده از تغییر قبلی).

---

## 9. RTL و فارسی

- **قوت:** `lang="fa" dir="rtl"` (`layout.tsx:45`)، 57 استفاده از یوتیلیتی منطقی (`ms/me/ps/pe/start/end`)، تنها 2 کلاس فیزیکی در کد محصول: `coach-select-field.tsx:29` و `session-month-calendar.tsx:123` (برای مرکز نقطه). اعداد با `digitsOnly`/`toPersianDigits` مدیریت می شوند.
- **ضعف:** شیت بستن «Close» (M10)، آلرت `text-left` (M11)، و متن 9/10px که در فارسی خوانایی را بیشتر کاهش می دهد (M4).

---

## 10. دسترس پذیری

| مورد | وضعیت |
|---|---|
| focus ring سراسری | **موجود** (`globals.css:912-914` روی `a, button, input, select, textarea, label, [tabindex]`) |
| آیکون های تزئینی | 327 مورد `aria-hidden="true"` |
| نام کنترل ها | 76 `aria-label`؛ هیچ دکمه آیکونی بدون نام پیدا نشد |
| عناصر کلیک شدنی غیر semantic | صفر |
| نام دسترس پذیر شیت ها | هر 5 `SheetContent` یک `SheetTitle` دارد |
| خطای فرم | `role="alert"` در `AuthFormError` و `Alert` |
| ناوبری | `nav aria-label` و `aria-current` در تب بار مربی؛ ادمین `aria-current` همیشگی (M12) |
| اندازه هدف لمسی | سواچ تم 18px (M6) |
| حرکت | `motion-safe` در 27 نقطه + `@media (prefers-reduced-motion)` در `globals.css:1522`؛ استثنا `Skeleton` (L3) |
| skip link | ندارد (L4) |
| زبان صفحه خوان | `lang="fa"` درست؛ تنها رشته انگلیسی «Close» (M10) |

---

## 11. PWA

- precache حداقلی، `/~offline` استاتیک، `NetworkOnly` برای API و ناوبری، `neverCachePrivateResponses`؛ مطابق `AGENTS.md` و بدون یافته.
- بنر آفلاین `<output>` است (aria-live ضمنی) و `z-[70]` بالاتر از داک.
- `themeColor` روشن/تاریک با `THEME_INIT_SOURCE` همگام است.
- تنها نکته قابل ذکر: بهروزرسانی SW با توست تایید کاربر انجام می شود؛ پیام توست از کتابخانه `@yusufceng1z/ding-react` می آید و دسترس پذیری آن در این ممیزی بررسی نشد (خارج از کد پروژه).

---

## 12. موارد مثبت تاییدشده

1. توکن سه لایه واقعی با 5 پریست × 2 حالت و بازتنظیم `--ui-*`، بدون دست زدن به اکسنت.
2. شکل از توکن می آید: 143 مصرف `--ui-control-radius`، 31 کارت، 19 بج؛ خام `rounded-xl` در کد محصول تقریبا صفر.
3. الگوی دایرکتوری یکدست در چهار صفحه (باند، شیت، کپسول، فیلتر URL).
4. حالت ها تفکیک شده اند: `Skeleton` برای بار اول، `ErrorState` با تلاش دوباره، خالی با ریست، توست موفقیت/خطا (50 `toast.success`، 16 `toast.error`).
5. نظم RTL در کد محصول (2 استثنا).
6. دسترس پذیری پایه بالاتر از میانگین: focus ring سراسری، برچسب آیکون ها، شیت نام دار.
7. `ThemePreview` از کامپوننت های واقعی استفاده می کند، پس رگرسیون توکن در همان صفحه دیده می شود.

---

## 13. ترتیب پیشنهادی رفع

1. **بدون تغییر ظاهر:** H2 (انتقال انیمیشن)، M9 (helper بازگشت)، M10/M11 (برچسب و کلاس فیزیکی primitive)، L1، L3.
2. **کنتراست:** H1، M1، M2.
3. **یکدستی:** M7، M8، M12، L2.
4. **تایپوگرافی:** M3، M4.
5. **داشبورد:** H3، M5.
6. **خوشایند:** M6، L4-L6.

هیچ کدام تا تایید صریح اجرا نمی شوند.
