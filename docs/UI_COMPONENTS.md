# کامپوننت های رابط کاربری

فهرست واقعی کامپوننت های موجود، نقش هرکدام، تکرارهای باقی مانده و کمبودها. شمارش ها در تاریخ ۱۴۰۵/۰۹/۲۵ از درخت کد گرفته شده اند.

مرجع: `src/components/ui/` (**22 فایل**، shadcn روی Base UI)، `src/components/shared/` (**25 فایل**)، `src/features/coach/components/` (**144 فایل**)، `src/features/admin/components/` (**17 فایل**).

---

## 1. موجودی

| گروه | تعداد | نقش |
|---|---|---|
| `components/ui` | 22 | primitive های shadcn/Base UI |
| `components/shared` | 25 | پوسته های مشترک auth، پیکر، تم، OTP و استثناهای خطا |
| `features/coach/components` | 144 | صفحات و بلوک های مربی (شامل `clubs/`، `sessions/`، `students/`، `attendance/`، `settings/`، `dashboard/`) |
| `features/admin/components` | 17 | صفحات و شیت های ادمین |
| `features/auth/forms` + `features/auth/components` | 9 فرم + 5 کامپوننت | ورود، ثبت نام، OTP، تکمیل پروفایل |
| `features/pwa/components` | 4 | بنر آفلاین، دکمه تلاش دوباره، توست آپدیت و ثبت SW |

### primitive های نصب شده
`accordion`, `alert`, `avatar`, `badge`, `button`, `card`, `chart`, `combobox`, `empty`, `field`, `input`, `input-group`, `input-otp`, `label`, `radio-group`, `select`, `separator`, `sheet`, `skeleton`, `textarea`, `toggle`, `toggle-group`.

**نصب نشده و لازم نیست الان:** `table` (لیست ها ردیف کارتی هستند و برای موبایل درست است)، `drawer` (با `Sheet` پایین انجام می شود)، `dialog` (همه جریان ها شیت هستند)، `tabs` (تب های دیتیل با `ToggleGroup` segmented ساخته می شوند)، `slider`, `scroll-area`.

**نصب شده ولی کم مصرف:** `accordion` (1 فایل)، `combobox` (1)، `radio-group` (1)، `select` (1)، `chart` (2)، `input-otp` (1). حذف هیچ کدام بدون بازبینی مصرف امن نیست.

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
| `otp-input` | کد ۵ رقمی | `autoComplete="one-time-code"`، اعداد فارسی نمایشی |
| `stepper` | مراحل ثبت نام | `ol` سمنتیک با `aria-current="step"` |
| `step-one-fields` | فیلدهای مشترک مرحله ۱ | بین هنرجو/مربی |
| `belt-picker` | انتخاب کمربند | گروه بندی رنگی/پوم/دان |
| `photo-picker` | آپلود عکس | — |
| `date-picker`, `time-picker`, `month-picker`, `wheel-column` | انتخاب تاریخ/ساعت/ماه | چرخ داخل شیت، حالت `embedded` |
| `sheet-actions` | ردیف دو دکمه ای | ساختار مشترک CTA (30 فایل) |
| `taekyar-mark` | خانواده SVG برند | تنها محل SVG دستی |
| `theme-provider`, `theme-switch` | تم | سواچ اکسنت ۱۸px |
| `not-found-screen`, `route-error-screen` | 404 و خطای مسیر | پوسته های خطای سراسری |
| `skip-link` | پرش به محتوا | اولین عنصر قابل فوکوس در ریشه |

---

## 3. سطوح مشترک دامنه مربی

| کامپوننت | نقش |
|---|---|
| `coach-band` + `coach-band-bar` | هدر باند تیره (21 فایل) |
| `coach-sheet` | بدنه صفحه روی باند (27 فایل) |
| `detail-band` | هدر هویت دیتیل (آواتار/آیکون، عنوان، زیرنویس، متا) |
| `coach-page-header` | هدر صفحات مسطح (فرم ها) |
| `action-dock`, `form-dock`, `create-fab` | داک و CTA پایین |
| `section-heading`, `section-empty`, `route-empty` | تیتر بخش، خالی کوچک و خالی مسیر |
| `status-badge`, `status-filter-chips` | بج وضعیت و چیپ های فیلتر مشترک |
| `person-avatar` | آواتار شخص (عکس یا مونوگرام کمربندی) |
| `coach-action-menu` | شیت «عملیات» با ردیف های 48px |
| `coach-search-row` | کپسول جستجوی چسبان + `BAND_CIRCLE`/`STUCK_CIRCLE` |
| `filter-circle-button`, `filter-sheet-section`, `filter-sheet-actions` | فیلتر دایرکتوری و شیت فیلتر |
| `student-roster`, `student-row`, `student-roster-skeleton` | ردیف و رستر هنرجو |
| `student-picker-sheet-body`, `student-picker-row` | شیت انتخاب هنرجو |
| `menu-link-row`, `admin-menu-card` | ردیف های منو/تنظیمات |
| `error-state`, `load-more-sentinel` | خطای خواندن و بارگذاری صفحه بعد |
| `coach-tab-bar`, `coach-bell` | ناوبری ۵ تب و زنگ اعلان |
| `page-enter` | ثابت انیمیشن ورود (`PAGE_ENTER`) |

---

## 4. تکرارها

### رفع شده

| # | مورد | نتیجه |
|---|---|---|
| C1 | `AdminBand` نسخه کپی `CoachBandBar` بود | حذف شد؛ صفحات ادمین از `CoachBandBar` با `bell={false}` استفاده می کنند |
| C2 | بلوک خالی دستی در ۱۵ نقطه | `RouteEmpty` (خالی مسیر) و `SectionEmpty` (خالی بخش) جایگزین شدند |
| C3 | منطق `searchStuck` و ثابت های دایره در دو دایرکتوری | `CoachSearchRow` و `BAND_CIRCLE`/`STUCK_CIRCLE` مشترک شدند |
| C4 | `EmptyDescription` و بج وضعیت با اندازه های محلی | به توکن `type-body`/`type-micro` منتقل شدند |

### باقی مانده

| # | مورد | شواهد | شدت |
|---|---|---|---|
| C5 | `FormDock` ساختار `SheetActions` را دستی بازنویسی می کند | `form-dock.tsx` در برابر `sheet-actions.tsx` | پایین |
| C6 | `PAGE_ENTER` در چند `page.tsx` داخل `src/app` دستی تکرار شده | `coach/page.tsx`، `coach/students/new/page.tsx`، `coach/students/invite/page.tsx`، `coach/invitations/page.tsx` | پایین |
| C7 | دو منبع ناوبری: تب بار و گرید داشبورد | `coach-tab-bar.tsx`، `dashboard-quick-grid.tsx` | متوسط |
| C8 | گرید داشبورد استایل کارت را دستی با `[var(--ui-card-*)]` بازسازی می کند | `dashboard-quick-grid.tsx:21-22` | پایین |

---

## 5. کامپوننت های غایب

| نیاز | چرا | تکرار فعلی |
|---|---|---|
| `StatTile` / `StatGrid` | داشبورد آمار و نمودار مرجع COA-001 را ندارد | گرید داشبورد (C7/C8) |
| `PageHeader` سراسری بین نقش ها | ادمین و مربی اکنون `CoachBandBar` را شریک اند؛ نیاز واقعی باقی نمانده | — |

`EmptyState` و `DirectorySearch` دیگر غایب نیستند؛ به `RouteEmpty`/`SectionEmpty` و `CoachSearchRow` منتقل شدند.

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
7. کنترل فشرده ارتفاع بصری خودش را دارد، اما هدف لمسی با `tap-target` یا `after:-inset-*` به 44px می رسد.

### نمونه مشخصات: `Button`
- واریانت ها: `default`, `brand`, `outline`, `field`, `secondary`, `ghost`, `destructive`, `link`.
- اندازه ها: `default`, `cta`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`.
- حالت `loading`: لودر سه نقطه‌ای `LoadingDots` در انتهای خط، دکمه غیرفعال، برچسب «در حال ...».
- `brand` تنها CTA اصلی است؛ در هر نما حداکثر یک CTA brand.
- کنتراست `--ui-brand-ink` روی `--ui-brand-bg` در همه اکسنت ها AA است؛ مشکل قبلی `text-white` بسته شد.
- بدهی باز: بعضی دکمه های فرم `rounded-(--ui-control-radius)` را تحمیل می کنند (T5 در `docs/UI_DEBT_BACKLOG.md`).

### نمونه مشخصات: `Card`
- `--ui-card-bg`, `--ui-card-radius`, `--ui-card-border`, `--ui-card-shadow`, `--ui-card-image`, `--ui-card-backdrop`.
- `size="sm"` برای ردیف های فشرده.
- ممنوع: کارت داخل کارت برای همان سطح اطلاعات.

### نمونه مشخصات: `Sheet`
- پایین، `rounded-t-(--ui-sheet-radius)`، `SheetTitle` اجباری برای نام دسترس پذیر.
- دکمه بستن: `size-11` بصری حذف شد؛ دکمه فشرده با `after:-inset-2` هدف 44px دارد و `sr-only` آن «بستن» است.
- محتوای داخل شیت هنگام بسته شدن نباید عوض شود (`open ? state : lastRef`).
- بدنه اسکرول دار باید `-mx-1.5 px-1.5` جبران کننده داشته باشد تا رینگ فوکوس بریده نشود.
- `transition` شیت گارد `prefers-reduced-motion` ندارد (D5).

### نمونه مشخصات: `StatusBadge`
- `tone` از شش مقدار؛ برچسب ها از جدول های `FEE_META`, `INSURANCE_META`, `ATTENDANCE_META` می آیند، نه کپی دوم.
- اندازه پایه `type-micro` (11/16/600)؛ بازنویسی محلی اندازه مجاز نیست.

---

## 7. مسائل primitive های تولیدشده (shadcn)

| فایل | مشکل | وضعیت |
|---|---|---|
| `ui/combobox.tsx:123,130` | `pr-8` و `right-2` فیزیکی | باقی مانده؛ در مصرف با override جبران می شود |
| `ui/toggle-group.tsx:71` | `rounded-l-*`/`rounded-r-*` فیزیکی در حالت `spacing=0` | باقی مانده؛ مصرف فعلی همیشه `spacing={1}` است |
| `ui/sheet.tsx:55` | `transition` بدون گارد کاهش حرکت | باقی مانده (D5) |
| `ui/alert.tsx:6,51` | نسخه قبلی `text-left`/`right-2` داشت | رفع شد؛ اکنون `text-start` و `end-2` است |
| `ui/sheet.tsx:64-68` | نسخه قبلی برچسب انگلیسی «Close» و `right-3` داشت | رفع شد؛ اکنون «بستن» و `end-3` است |
| `ui/skeleton.tsx:5` | پالس بدون `motion-safe` | رفع شد |

قاعده: اصلاح هر فایل باقی مانده تغییر «کامپوننت تولیدی» است و باید با تایید و در یک کامیت مستقل انجام شود، چون هر بار `shadcn add` می تواند بازنویسی کند.
