# کامپوننت های رابط کاربری

فهرست واقعی کامپوننت های موجود، نقش هرکدام، تکرارها و کمبودها. مرجع: `src/components/ui/` (25 فایل، تولید shadcn روی Base UI)، `src/components/shared/` (23 فایل)، `src/features/coach/components/` (131 فایل)، `src/features/admin/components/` (15 فایل).

---

## 1. موجودی

| گروه | تعداد | نقش |
|---|---|---|
| `components/ui` | 25 | primitive های shadcn/Base UI |
| `components/shared` | 23 | پوسته های مشترک auth، پیکر، تم، OTP |
| `features/coach/components` | 131 | صفحات و بلوک های مربی (شامل `clubs/`، `sessions/`، `students/`، `attendance/`، `settings/`، `dashboard/`) |
| `features/admin/components` | 15 | صفحات ادمین |
| `features/auth` | 9 فرم + 5 کامپوننت | ورود، ثبت نام، OTP، تکمیل پروفایل |
| `features/pwa/components` | 4 | بنر آفلاین، توست آپدیت، نصب، ثبت SW |

### primitive های نصب شده
`accordion`, `alert`, `avatar`, `badge`, `button`, `card`, `chart`, `combobox`, `empty`, `field`, `input-group`, `input-otp`, `input`, `label`, `radio-group`, `scroll-area`, `select`, `separator`, `sheet`, `skeleton`, `slider`, `tabs`, `textarea`, `toggle-group`, `toggle`.

**نصب نشده و لازم نیست الان:** `table` (لیست ها ردیف کارتی هستند و برای موبایل درست است)، `drawer` (با `Sheet` پایین انجام می شود)، `dialog` (همه جریان ها شیت هستند).

**نصب شده ولی کم مصرف:** `tabs` (تب های دیتیل با `ToggleGroup` segmented ساخته می شوند؛ `tabs` عملا بلااستفاده است)، `slider`, `radio-group`, `scroll-area`, `separator`, `chart`.

---

## 2. پوسته های مشترک (`components/shared`)

| کامپوننت | نقش | یادداشت |
|---|---|---|
| `auth-screen` | پوسته صفحه auth | `showHeader` برای SHR-004/005/OTP خاموش است |
| `auth-brand-header` | هدر برند | فقط `/login/clubs` |
| `auth-page-title`, `auth-page-lead` | تیتر و لید | — |
| `auth-field`, `auth-input`, `auth-select` | فیلد فرم | ورودی وسط چین |
| `auth-form-error` | خطای فرم | `role="alert"` دارد |
| `segmented` | انتخاب گروهی | روی `ToggleGroup` |
| `otp-input` | کد 5 رقمی | `autoComplete="one-time-code"`، اعداد فارسی نمایشی |
| `stepper` | مراحل ثبت نام | `ol` سمنتیک با `aria-current="step"` |
| `step-one-fields` | فیلدهای مشترک مرحله ۱ | بین هنرجو/مربی |
| `belt-picker` | انتخاب کمربند | گروه بندی رنگی/پوم/دان |
| `photo-picker` | آپلود عکس | — |
| `date-picker`, `time-picker`, `month-picker`, `wheel-column` | انتخاب تاریخ/ساعت/ماه | چرخ داخل شیت، حالت `embedded` |
| `sheet-actions` | ردیف دو دکمه ای | ساختار مشترک CTA |
| `taekyar-mark` | خانواده SVG برند | تنها محل SVG دستی |
| `theme-provider`, `theme-switch` | تم | سواچ اکسنت 18px |
| `not-found-screen` | 404 | — |

---

## 3. پوسته های دامنه مربی (استفاده مجدد داخلی)

| کامپوننت | نقش | مصرف |
|---|---|---|
| `coach-band` + `coach-band-bar` | هدر باند تیره | 34 |
| `coach-sheet` | بدنه صفحه روی باند | 27 |
| `coach-page-header` | هدر صفحات مسطح (فرم ها) | — |
| `action-dock`, `form-dock`, `fab-dock` | داک پایین | `form-dock` روی 5 مسیر فرم |
| `section-heading`, `section-empty` | تیتر بخش و خالی کوچک | 38 / 6 |
| `status-badge` | بج وضعیت | 55 |
| `person-avatar` | آواتار شخص | — |
| `coach-action-menu` | شیت «عملیات» | ردیف های 48px |
| `error-state` | خطای خواندن با تلاش دوباره | — |
| `load-more-sentinel` | بارگذاری صفحه بعد | — |
| `coach-tab-bar` | ناوبری 5 تب | — |
| `coach-bell` | زنگ اعلان | — |
| `page-enter` | ثابت انیمیشن ورود | 13 فایل |

---

## 4. تکرارها (کد تکراری واقعی)

| # | مورد | شواهد | شدت |
|---|---|---|---|
| C1 | `AdminBand` نسخه کپی `CoachBandBar` است با همان رشته کلاس ها و ساختار | `admin/components/admin-band.tsx:21-53` در برابر `coach/components/coach-band-bar.tsx:25-63` | متوسط |
| C2 | بلوک خالی (`Empty` + `EmptyMedia` + عنوان) در 15 نقطه و 13 فایل تکرار شده، با اندازه های 14/15px و اکشن ریست ناهمگون | `sessions-directory.tsx:181,224`، `admin/*-screen.tsx`، `~offline/page.tsx:11`، `students-list.tsx` | متوسط |
| C3 | ثابت های `BAND_CIRCLE` / `STUCK_CIRCLE` و منطق `searchStuck` در دو دایرکتوری کپی شده | `students-directory.tsx:43-70`، `sessions-directory.tsx:27-45` | متوسط |
| C4 | `FormDock` همان ساختار `SheetActions` را دستی بازنویسی می کند | `form-dock.tsx:18-27` در برابر `sheet-actions.tsx:20-27` | پایین |
| C5 | رشته `PAGE_ENTER` در 7 صفحه داخل `src/app` دستی تکرار شده | `coach/page.tsx:10`، `coach/exams/page.tsx:7`، `coach/students/new/page.tsx:8`، … | پایین |
| C6 | سه نسخه از فهرست ناوبری: تب بار، گرید داشبورد، پیش نمایش تم | `coach-tab-bar.tsx:9-15`، `dashboard-quick-grid.tsx:28-38`، `theme-preview.tsx:23-28` | متوسط |
| C7 | تایل کارت داشبورد استایل کارت را دستی با `[var(--ui-card-*)]` بازسازی می کند | `dashboard-quick-grid.tsx:21-22` | پایین |

---

## 5. کامپوننت های غایب (کمبود واقعی)

| نیاز | چرا | تکرار فعلی |
|---|---|---|
| `EmptyState` مشترک (آیکون، تیتر، توضیح، اکشن ریست) | 15 بلوک دستی | C2 |
| `DirectorySearch` (کپسول چسبان + دو دکمه) | دو دایرکتوری کپی | C3 |
| `StatTile` / `StatGrid` | داشبورد مرجع COA-001 آمار دارد، پیاده سازی ندارد | — |
| `PageHeader` مشترک بین نقش ها | `AdminBand` جدا از `CoachBandBar` | C1 |
| `DataTable` یا `ListRow` مشترک | ردیف های هنرجو/باشگاه/کلاس شبیه اند ولی جدا نوشته شده اند | — |

---

## 6. مشخصات قرارداد کامپوننت

هر primitive یا کامپوننت مشترک جدید باید این قرارداد را رعایت کند:

```ts
type ComponentProps = {
  // ظاهر از توکن، نه props رنگی
  tone?: "neutral" | "brand" | "success" | "warning" | "danger" | "info";
  size?: "sm" | "default" | "lg";
  className?: string; // فقط چیدمان
};
```

قواعد:
1. هیچ رنگ/شعاع خام در prop یا `className` مصرفی؛ `tone` به جدول مرکزی نگاشت می شود (مثل `STATUS_TONES`).
2. هر حالت تعاملی باید `hover`, `focus-visible`, `active`, `disabled`, `aria-invalid` را داشته باشد؛ focus ring از `--ring`.
3. شکل از `--ui-*-radius` می آید. `Card` هرگز `rounded-*` مجدد نمی گیرد.
4. کارت دکمه ای نیست؛ اگر کل سطح کلیک پذیر است، عنصر ریشه `button`/`a` باشد (نه `div` + onClick).
5. متن خطا `role="alert"`، بارگذاری `aria-busy`، وضعیت `role="status"` جایی که مناسب است.
6. یک کامپوننت export شده در هر فایل، نام فایل = نام کامپوننت.

### نمونه مشخصات: `Button`
- واریانت ها: `default`, `brand`, `outline`, `field`, `secondary`, `ghost`, `destructive`, `link`.
- اندازه ها: `default`, `cta`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`.
- حالت `loading`: اسپینر در انتهای خط، دکمه غیرفعال، برچسب «در حال ...».
- `brand` تنها CTA اصلی است؛ در هر نما حداکثر یک CTA brand.
- مشکل فعلی: `text-white` روی `--ui-brand-bg` برای اکسنت های روشن کنتراست AA ندارد (بخش 4 سند سیستم طراحی).

### نمونه مشخصات: `Card`
- `--ui-card-bg`, `--ui-card-radius`, `--ui-card-border`, `--ui-card-shadow`, `--ui-card-image`, `--ui-card-backdrop`.
- `size="sm"` برای ردیف های فشرده.
- ممنوع: کارت داخل کارت برای همان سطح اطلاعات (`dashboard-today-classes.tsx:54` خطا را داخل `Card` می گذارد).

### نمونه مشخصات: `Sheet`
- پایین، `rounded-t-(--ui-sheet-radius)`, `SheetTitle` اجباری برای نام دسترس پذیر.
- محتوای داخل شیت هنگام بسته شدن نباید عوض شود (`open ? state : lastRef`).
- بدنه اسکرول دار باید `-mx-1.5 px-1.5` جبران کننده داشته باشد تا رینگ فوکوس بریده نشود.
- مشکل فعلی: دکمه بستن `sr-only` انگلیسی «Close» و موقعیت فیزیکی `right-3` دارد (`sheet.tsx:64-68`).

### نمونه مشخصات: `StatusBadge`
- `tone` از شش مقدار؛ برچسب ها از جدول های `FEE_META`, `INSURANCE_META`, `ATTENDANCE_META` می آیند، نه کپی دوم.
- اندازه پایه 12px؛ بازنویسی به 10px در لیست هنرجویان ناسازگار است (بخش 7 سند سیستم طراحی).

---

## 7. مسائل primitive های تولیدشده (shadcn)

| فایل | مشکل | اثر |
|---|---|---|
| `ui/sheet.tsx:64-68` | برچسب بستن انگلیسی «Close»، موقعیت `right-3` فیزیکی | صفحه خوان فارسی «Close» می شنود؛ در RTL جای دکمه ممکن است خلاف انتظار باشد |
| `ui/alert.tsx:6` | `text-left` و `pr-18` سخت شده | همه مصرف های فعلی `text-start` می گذارند، اما اولین مصرف بدون override در RTL چپ چین می شود |
| `ui/alert.tsx:51` | `AlertAction` با `absolute right-2` فیزیکی | در RTL روی لبه اشتباه می نشیند |
| `ui/combobox.tsx:119,126` | `pr-8`, `right-2` فیزیکی | فقط در `coach-select-field.tsx:29` با override جبران شده |
| `ui/skeleton.tsx:4` | `animate-pulse` بدون `motion-safe` | کاربر با کاهش حرکت همچنان پالس می بیند |
| `ui/toggle-group.tsx:71` | `rounded-l-lg` / `rounded-r-lg` فیزیکی | در حالت `spacing=0` در RTL آینه نمی شود (فعلا `spacing={1}` است) |

قاعده: اصلاح این فایل ها تغییر «کامپوننت تولیدی» است و باید با تایید و در یک کامیت مستقل انجام شود، چون هر بار `shadcn add` می تواند بازنویسی کند.

---

## 8. نقشه راه کامپوننت (پس از تایید)

| فاز | کار | اثر |
|---|---|---|
| 1 | ساخت `EmptyState` مشترک و جایگزینی 15 بلوک | حذف 1 الگوی تکراری، یکدستی اکشن ریست |
| 1 | استخراج `DirectorySearch` از دو دایرکتوری | حذف منطق `searchStuck` تکراری |
| 2 | یکی کردن `AdminBand` با `CoachBandBar` (prop برای زنگ و عنوان اختیاری) | حذف کد کپی |
| 2 | `FormDock` روی `SheetActions` | یک ساختار CTA |
| 3 | `StatTile` و بازگرداندن آمار داشبورد مطابق COA-001 | سلسله مراتب اطلاعات |
| 3 | اصلاح `Sheet`/`Alert` در یک کامیت مستقل با تست RTL | رفع باگ نهفته |
