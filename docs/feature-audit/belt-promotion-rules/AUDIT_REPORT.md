# گزارش ممیزی قوانین ارتقای کمربند و واجد شرایط بودن آزمون

- تاریخ ممیزی: 2026-12-29
- نوع کار: ممیزی فقط خواندنی (Read-only)؛ هیچ کد، اسکیما، دیتابیس، migration، seed، تنظیمات، UI یا وابستگی‌ای تغییر داده نشد و هیچ migration/seed/تستی اجرا نشد.
- مخازن بررسی‌شده:
  - PWA: `C:\Users\mmema\OneDrive\Desktop\taekyar-pwa`، شاخه `main`، HEAD `4119817`. پنج فایل دارای تغییر نامرتبط از قبل هستند: `src/app/coach/attendance/page.tsx`، `src/app/coach/sessions/[id]/attendance/page.tsx`، `src/app/coach/sessions/page.tsx`، `src/app/~offline/page.tsx`، `src/features/auth/components/logout-button.tsx`. این تغییرات دست‌نخورده باقی ماندند.
  - Backend: `C:\Users\mmema\OneDrive\Desktop\taekyar-backend`، شاخه `main`، HEAD `06bc277`. یک تغییر از قبل در `prisma/seed/belts-data.ts` وجود دارد: `durationMonth` کمربندهای `POOM_1` و `DAN_1` از `9` به `12` تغییر کرده است (خطوط 57 و 70 در working tree). این تغییر دست‌نخورده باقی ماند و در این گزارش به‌عنوان «وضعیت فعلی working tree» ذکر می‌شود، نه یک تغییر تأییدشده.
- محدوده: قوانین ارتقا، محاسبه انتظار زمانی و سن، مسیرهای شاخه‌ای، اتصال آزمون‌ها به کمربندها، seeded data، هم‌راستایی Backend و PWA، و وضعیت داده‌های موجود دانش‌آموزان.
- روش: بررسی مستقیم فایل‌ها و خطوط کد، `git status`/`git diff`، جست‌وجوی ارجاعات و بررسی تست‌های موجود. مقدار واقعی جداول دیتابیس توسعه/تولید بررسی نشد (دسترسی خواندنی به DB در این ممیزی انجام نشد)؛ بنابراین هرجا درباره داده واقعی صحبت می‌شود، فقط وضعیت seed/کد مبنا است و با «نیازمند تأیید» علامت خورده است.

## خلاصه اجرایی

1. **مدل داده برای مسیرهای شاخه‌ای کافی نیست.** `Belt` فقط یک رابطه خودارجاع `nextBeltId` دارد (یک جانشین برای هر کمربند) و `Belt.minAge`/`maxAge`/`durationMonth` روی خود کمربند مقصد/مبدأ ذخیره می‌شوند. قوانین جدید برای یک مقصد واحد، شرایط متفاوت بر اساس مبدأ دارند؛ نمونه قطعی: `Poom 4 → Dan 5` حداقل سن 22 و `Dan 4 → Dan 5` حداقل سن 25. یک `DAN_5.minAge` نمی‌تواند هر دو را بیان کند.
2. **Backend از `level + 1` استفاده می‌کند، نه از مسیر صریح.** در `assignBelt` کاندیدهای ارتقا با `level: current.belt.level + 1` پیدا می‌شوند (`student.service.ts:544`) و `nextBeltId` در اعتبارسنجی ارتقا اصلاً استفاده نمی‌شود. بنابراین `nextBeltId` فقط در فیلتر `GET /student?beltExamId=` و پاسخ‌های API نقش دارد و آن هم به‌صورت زنجیره خطی seed شده است.
3. **سن در «امروز» محاسبه می‌شود، نه در تاریخ آزمون.** Backend در `assignBelt` از `differenceInCalendarYears(today, target.birthDate)` استفاده می‌کند (`student.service.ts:537,548`) و PWA نیز `ageFromIso` را بر اساس `new Date()` (امروز مرورگر) محاسبه می‌کند (`student-belts.ts:162-172`). این می‌تواند باعث ارتقای اشتباه شود؛ مثلاً فردی که در تاریخ آزمون 15 ساله بوده ولی هنگام ثبت ارتقا 16 ساله شده، می‌تواند به `Dan 1` ارتقا یابد در حالی که در تاریخ آزمون باید `Poom 1` می‌گرفت.
4. **انتظار زمانی در مسیر آزمون به تاریخ آزمون گره خورده، اما با یک گیت اضافی «امروز» محدود شده است.** `eventDate >= current.nextBeltDate` بررسی می‌شود (`student.service.ts:581-583`) و `eventDate <= today` نیز لازم است (`579`)، ولی قبل از آن کل عملیات با `current.nextBeltDate > today` رد می‌شود (`540-542`). برای ارتقای غیرآزمونی نیز `dto.beltDate` فقط «آینده نباشد» اعتبارسنجی می‌شود و می‌تواند قبل از `nextBeltDate` یا حتی قبل از `current.beltDate` باشد.
5. **قواعد seed با قوانین جدید کامل منطبق نیستند.** مهم‌ترین مغایرت‌های قطعی: `DAN_1.minAge = 15` به‌جای شرط «بیش از 15»؛ `DAN_3` فاقد `minAge: 18` و دارای `maxAge: 18` (که برای `Dan 3` نباید سقف باشد)؛ `POOM_4.maxAge = 18` به‌صورت inclusive در حالی که قانون «تا زیر 18 سال» است؛ `DAN_5.minAge = 25` که مسیر `Poom 4 → Dan 5` با حداقل 22 را رد می‌کند؛ `DAN_10` در enum وجود دارد ولی در seed نیست؛ و قواعد `Dan 8 → Dan 9` و `Dan 9 → Dan 10` نیازمند تأیید فدراسیون هستند.
6. **PWA و Backend در چند نقطه اختلاف مستقیم دارند.** مهم‌ترین آن: `nextStudentBelt` برای `poom-4` مقدار `dan-4` برمی‌گرداند (`student-belts.ts:149-152`) در حالی که قانون جدید `Poom 4 → Dan 5` است و Backend با `level + 1` از `POOM_4` (level 9) به کمربندهای level 10 یعنی `DAN_5` می‌رسد. همچنین PWA در چند مسیر شاخه‌ای (مثل `Poom 1 → Dan 2`) قابلیت انتخاب ندارد و قواعد سنی را در بیشتر موارد اعمال نمی‌کند.
7. **seed داده‌های مدیر را بازنویسی می‌کند.** `prisma/seed/seed.ts:19-40` برای هر کمربند `upsert` با `update: belt` انجام می‌دهد و سپس همه `nextBeltId`ها را به‌صورت خطی بر اساس `order` بازنویسی می‌کند. در مورد آزمون‌ها، فیلدهای اسکالر آزمون‌های seed بازنویسی می‌شوند (`49-68`)، اما `beltIds` موجود در `belt-exams-data.ts` اصلاً در seed استفاده نمی‌شود؛ در نتیجه در seed تازه، آزمون‌ها هیچ کمربندی متصل ندارند.
8. **فیلتر دانش‌آموزان واجد شرایط آزمون (`GET /student?beltExamId=`) ناقص و متکی بر زنجیره خطی است.** این فیلتر فقط `gender`، `nextBeltDate <= eventDate` و عضویت `currentBelt.belt.nextBeltId` در `exam.belts` را بررسی می‌کند (`student.service.ts:368-381`)؛ سن در تاریخ آزمون، `rankType`، و صحت مسیر را بررسی نمی‌کند و چون `nextBeltId` خطی است، مثلاً برای آزمون `DAN_1` دانش‌آموز `RED` را پیدا نمی‌کند (چون `RED.nextBeltId` به `POOM_1` اشاره دارد).
9. **داده‌های موجود دانش‌آموزان با ساختار پیشنهادی سازگارند، اما نیازمند مهاجرت ساختاری برای قواعد مسیرمحور هستند.** `StudentCurrentBelt.beltDate` تاریخ معتبر کمربند فعلی است و نیاز به فیلد جداگانه تاریخ ثبت‌نام فدراسیون نیست. با این حال افزودن جدول قواعد انتقال (یا ساختار معادل) برای بیان `source → target` با انتظار و بازه سنی مخصوص هر مسیر لازم است. مقدار ذخیره‌شده `nextBeltDate` در رکوردهای موجود ممکن است بر اساس `durationMonth` قدیمی محاسبه شده باشد و پس از اصلاح قواعد/seed باید سیاست بازمحاسبه یا اعتبارسنجی پویا مشخص شود.
10. **هیچ تست خودکاری برای قواعد ارتقای کمربند/واجد شرایطی آزمون در Backend یا PWA وجود ندارد.** تست‌های Backend شامل `test/date-service.manual-test.ts` و checkهای دیگر است ولی تستی برای `assignBelt` یا فیلتر `beltExamId` پیدا نشد. تست‌های Playwright PWA فقط ارجاع `currentBelt: null` در fixture دارند و spec کمربند/آزمون ندارند.

---

## ۱) معماری فعلی و ساختار دیتابیس

### ۱-۱) نمای کلی

- Backend: NestJS + Prisma + PostgreSQL در `C:\Users\mmema\OneDrive\Desktop\taekyar-backend`.
- PWA: Next.js 16.4.6 App Router + React 19 + shadcn/Base UI + SWR در `C:\Users\mmema\OneDrive\Desktop\taekyar-pwa`.
- ارتباط: PWA از طریق کلاینت `ky` و endpointهای `/api/v1` با Backend صحبت می‌کند؛ احراز هویت مبتنی بر کوکی و CSRF است. UI کمربند/آزمون در `src/features/coach/components/students/` و `src/features/coach/lib/` قرار دارد.

### ۱-۲) مدل‌های دیتابیس مرتبط

فایل مرجع: `C:\Users\mmema\OneDrive\Desktop\taekyar-backend\prisma\schema.prisma`

- `enum BeltName` (خطوط 62–82): شامل `WHITE, YELLOW, GREEN, BLUE, RED, POOM_1..POOM_4, DAN_1..DAN_10`. نکته: `DAN_10` در enum هست ولی در `prisma/seed/belts-data.ts` نیست.
- `enum RankType` (خطوط 94–98): `COLOR`, `POOM`, `DAN`.
- `model Student` (خطوط 229–273): رابطه‌های `currentBelt StudentCurrentBelt?` (خط 252) و `beltHistory BeltHistory[]` (خط 254). همچنین `birthDate` برای محاسبه سن در دسترس است. تاریخ عضویت باشگاه یا تاریخ عضویت در سامانه جایگزین `beltDate` نیست و در کد ارتقا استفاده نمی‌شود.
- `model StudentCurrentBelt` (خطوط 482–499):
  - `studentId` یکتا (خط 485)، `beltId` (486).
  - `beltDate DateTime @db.Date` (488): تاریخ کسب کمربند فعلی.
  - `nextBeltDate DateTime? @db.Date` (489): تاریخ موعد محاسبه‌شده برای ارتقای بعدی؛ در `buildBeltData` و `assignBelt` با `calculateNextBeltDate` پر می‌شود.
  - رابطه با `Belt` و `Student`.
- `model Belt` (خطوط 519–557):
  - `name BeltName @unique` (522)، `level Int` (523)، `order Int?` (524).
  - `rankType RankType` (526)، `rank Int?` (527).
  - `minAge Int?` (535)، `maxAge Int?` (536)، `durationMonth Int` (537).
  - رابطه پیشرفت: `nextBeltId String?` (545)، `nextBelt Belt? @relation("BeltProgression", fields: [nextBeltId], references: [id])` (546)، `prevBelts Belt[] @relation("BeltProgression")` (547). این رابطه یک‌به‌چند از سمت والد است و هر کمربند فقط یک `nextBelt` می‌تواند داشته باشد، اما چند کمربند هم‌سطح می‌توانند به یک والد اشاره کنند.
  - رابطه‌های دیگر: `currentBelts`، `beltHistories`، `beltExams` (543) و `beltPoomsaes`.
  - نکته ساختاری: `level` یکتا نیست؛ جفت‌های هم‌سطح وجود دارند (`POOM_1`/`DAN_1` هر دو level 6، `POOM_2`/`DAN_2` level 7، `POOM_3`/`DAN_3` level 8، `POOM_4`/`DAN_4` level 9) و `DAN_5` level 10 است.
- `model BeltHistory` (خطوط 726–743): `achievedAt`، `studentId`، `beltId`، ایندکس‌ها شامل `@@index([studentId, achievedAt])` (741). پس از migration `20260820185802_harden_data_integrity` قید یکتای `(student_id, belt_id)` حذف شده است؛ یعنی امکان ثبت چند رکورد برای یک کمربند برای یک دانش‌آموز وجود دارد و در assignBelt/Bulk/Federation نیز هر ارتقا/تغییر یک رکورد جدید می‌سازد.
- `model BeltExam` (خطوط 745–763): `name`, `examNumber`, `eventDate` (751), `registerDate` (752), `genders Gender[]` (754), `eventPlaces String[]` (755), `belts Belt[]` (757). رابطه `belts` چندبه‌چند ضمنی بین `BeltExam` و `Belt` است. هیچ فیلد یا جدول جداگانه‌ای برای «واجد شرایط بودن»، «نتیجه آزمون»، «شرکت‌کننده» یا «نوع تصمیم (عادی/کمیته فنی)» وجود ندارد.
- `model Student` و DTOهای ورودی اجازه می‌دهند `beltDate` هنگام ایجاد/ویرایش/ایمپورت مقدار بگیرد؛ `AssignBeltDto` نیز `beltId` اجباری و `beltDate`/`beltExamId` اختیاری دارد.

### ۱-۳) migrationهای مرتبط

- `prisma/migrations/20260427150207_init/migration.sql`: ساخت `belts` با `duration_month INTEGER NOT NULL` (خط 102)، `student_current_belt` (از جمله یکتایی `student_id` خط 284)، `belt_history` (خطوط 213 به بعد) و یکتایی اولیه `(student_id, belt_id)` (خط 329).
- `prisma/migrations/20260819145658_add_club_student_coach_relations/migration.sql`: افزودن `next_belt_id` به `belts` (خط 33) و کلید خارجی `BeltProgression` (خط 135). این مدل همچنان فقط یک جانشین برای هر کمربند دارد.
- `prisma/migrations/20260820185802_harden_data_integrity/migration.sql`: حذف یکتایی `belt_history_student_id_belt_id_key` (خط 11) و جایگزینی با ایندکس‌های عادی. در نتیجه تاریخچه می‌تواند چند رویداد برای یک کمربند داشته باشد.
- هیچ migration یا جدول مرتبط با «قواعد انتقال کمربند» وجود ندارد.

---

## ۲) فایل‌ها و توابع مرتبط (با مسیر و شماره خط)

### ۲-۱) Backend

| فایل | خطوط | نقش |
|---|---|---|
| `src/modules/student/services/student.service.ts` | 61–89 | `create`: ساخت دانش‌آموز و رکورد `BeltHistory` اولیه با `dto.beltDate` |
| همان | 91–165 | `createBulk`: upsert گروهی دانش‌آموز؛ `buildUpdateData` و در صورت تغییر کمربند افزودن `BeltHistory` |
| همان | 191–201 | `buildCreateData`: ایجاد `currentBelt` با `buildBeltData` |
| همان | 203–212 | `buildUpdateData`: در bulk، `currentBelt` را upsert و در صورت تغییر بازنویسی می‌کند |
| همان | 230–238 | `buildBeltData`: `nextBeltDate = calculateNextBeltDate(beltDate, belt.durationMonth)` |
| همان | 368–381 | فیلتر `GET /student?beltExamId=` (جنسیت، `nextBeltDate <= eventDate`، `currentBelt.belt.nextBeltId in exam.belts`) |
| همان | 430–447 | `findOneDetail`: خروجی `currentBelt` با `belt` و آخرین `metrics` |
| همان | 531–624 | `assignBelt`: منطق کامل واگذاری/ارتقای کمربند |
| `src/modules/student/controllers/student.controller.ts` | 43–48، 66–70، 125–131 | `GET /student`, `GET /student/:id`, `PATCH /student/:id/belt` با نقش‌های COACH و ADMIN |
| `src/modules/student/dto/assign-belt.dto.ts` | 8–25 | `beltId` اجباری (UUID)، `beltDate` اختیاری با `@IsNotFutureDate`، `beltExamId` اختیاری |
| `src/modules/student/dto/query-student.dto.ts` | 65–68 | فیلتر `beltExamId` اختیاری UUID |
| `src/modules/belt/services/belt.service.ts` | 18–28 | `create` کمربند (فقط یکتایی نام) |
| همان | 62–85 | `update` کمربند |
| همان | 87–111 | `setNextBelt`: فقط جلوگیری از `nextBeltId === beltId`؛ اعتبارسنجی چرخه یا شاخه ندارد |
| همان | 156–158 | `calculateNextBeltDate(beltDate, durationMonths)` با `addJalaliMonths` |
| `src/modules/belt/dto/create-belt.dto.ts` | 13–18، 20–30، 63–80 | `level` حداکثر 15، `rankType`/`rank`، `minAge`/`maxAge`، `durationMonth` در مجموعه `[0,2,3,4,6,9,12,24,36,48,60,72,84,96,108,120]` |
| `src/modules/belt/controllers/belt.controller.ts` | 22–59 | CRUD و `setNextBelt` فقط ADMIN؛ `GET` برای احراز هویت‌شده |
| `src/modules/belt-exam/services/belt-exam.service.ts` | 19–32، 35–67، 69–71، 73–96 | `create`/`update` آزمون با اتصال `beltIds`؛ `list` با `include` کمربندها و فیلترها؛ `findOneById` با کمربندها |
| `src/modules/belt-exam/dto/create-belt-exam.dto.ts` | 42–58 | `registerDate` و `eventDate` اجباری؛ `beltIds` آرایه UUID اجباری |
| `src/modules/belt-exam/controllers/belt-exam.controller.ts` | 20–31 | نوشتن آزمون فقط ADMIN؛ خواندن برای کاربر احراز هویت‌شده |
| `src/common/utils/date.utils.ts` | 4–6، 20–28، 43–75، 77–79 | `addJalaliMonths`, `getJalaliParts`, `fromJalaliParts`, `compute` (تبدیل و محاسبه تقویم جلالی) |
| `prisma/seed/belts-data.ts` | 1–212 | داده اولیه 18 کمربند (بدون `DAN_10`)؛ `POOM_1`/`DAN_1` دارای تغییر uncommitted از 9 به 12 |
| `prisma/seed/seed.ts` | 16–40 | seed کمربندها با `props` و `update: belt` و اتصال خطی `nextBeltId` بر اساس `order` |
| همان | 42–69 | seed آزمون‌ها؛ `examData` بدون `beltIds` |
| `prisma/seed/belt-exams-data.ts` | 1–54 | سه آزمون seed با `beltIds` که توسط seed مصرف نمی‌شود |
| `src/modules/federation/services/federation.service.ts` | 491–505 | همگام‌سازی فدراسیون: اگر کمربند تغییر کند، `currentBelt` را upsert و `nextBeltDate` را با `durationMonth` مقصد محاسبه و `BeltHistory` جدید می‌سازد |
| `src/modules/federation/utils/federation.util.ts` | 23–54، 93–107، 109–146 | نگاشت نام کمربند، `acquisitionDate` → `beltDate` و الزامات نگاشت رکورد |
| `prisma/schema.prisma` | 62–98، 482–499، 519–557، 726–763 | مدل‌ها و enumهای فوق |
| `test/date-service.manual-test.ts` | 35–120 | تست دستی `addJalaliMonths` و رفتار منطقه زمانی؛ تست قواعد کمربند نیست |

### ۲-۲) PWA

| فایل | خطوط | نقش |
|---|---|---|
| `src/lib/student-belts.ts` | 4–46 | کلیدهای کمربند و متادیتای رنگ/پوم/دان |
| همان | 136–160 | `nextStudentBelt(belt, age)`: زنجیره سخت‌کدشده رنگ‌ها، انتخاب `red` بر اساس سن امروز، `poom` خطی و `poom-4 → dan-4`، `dan` خطی تا `dan-10` |
| همان | 162–172 | `ageFromIso`: محاسبه سن با `new Date()` امروز مرورگر (بدون تاریخ آزمون) |
| `src/features/coach/components/students/student-belt-form.tsx` | 99–146 | انتخاب کمربند بعدی با `nextStudentBelt(currentKey, ageFromIso(...))`، یافتن `nextBeltId` با نام، تعیین `needsExam`، فیلتر محلی `eligibleExams` و `upcomingExams`، بستن فرم با `isBeltAssignmentOpen` |
| همان | 250–268 | `useAssignStudentBelt` و ارسال `beltId` + `beltExamId` یا `beltDate` |
| همان | 303–405 | UI فرم تخصیص کمربند |
| `src/features/coach/components/students/student-belt-panel.tsx` | 37–55 | محاسبه کمربند بعدی با سن امروز، تاریخ موعد، درصد پیشرفت و `nextIsFederation` |
| همان | 132–170 | `FederationExamRow`: فیلتر محلی آزمون‌ها بر اساس `eventDate` نسبت به `new Date()`، `nextDate` و نام کمربند؛ بدون جنسیت/سن/اعتبار سرور |
| `src/features/coach/lib/students-options.ts` | 78–108، 144–150 | نگاشت نام API به کلید UI (`BELT_API_NAMES`, `beltApiName`, `beltKeyOf`) و `isBeltAssignmentOpen` با تاریخ امروز مرورگر |
| `src/features/coach/lib/student-filters.ts` | 18، 26–40 | فیلتر `exam` در URL و نگاشت به `beltExamId` برای `GET /student` |
| `src/features/coach/lib/student-api.ts` | 18–36، 78–84 | سریال‌سازی query دانش‌آموز، `PATCH student/:id/belt`، واکشی کمربندها با `sortBy=level` و `take=100` |
| `src/features/coach/lib/exam-api.ts` | 8–12 | واکشی `belt-exam` با `take=100`, `includeBelt=true` و مرتب‌سازی نزولی `eventDate` |
| `src/features/coach/hooks/use-student-mutations.ts` | 71–76 | `useAssignStudentBelt` و revalidate کلید `student` |
| `src/features/coach/hooks/use-belt-exams.ts` | 5–7 | SWR برای `["belt-exam","list"]` |
| `tests/sheets/fixtures.ts` | 106، 119، 129، 146 | تنها ارجاع کمربند در تست‌ها: `currentBelt: null`؛ تست قواعد کمربند وجود ندارد |

---

## ۳) منطق فعلی به‌صورت تفصیلی

### ۳-۱) Backend: محاسبه موعد بعدی و ذخیره‌سازی

1. **هنگام ایجاد دانش‌آموز** (`create`, `student.service.ts:61-89`) کمربند از روی نام در `Belt` پیدا می‌شود و `buildBeltData` (خطوط 230–238) رکورد `StudentCurrentBelt` را می‌سازد:
   - `beltDate = new Date(dto.beltDate)`
   - `nextBeltDate = addJalaliMonths(beltDate, belt.durationMonth)`
   - یک `BeltHistory` با `achievedAt = dto.beltDate` نیز ساخته می‌شود (خطوط 77–83).
2. **Bulk create/update** (`createBulk`, خطوط 91–165): برای هر دانش‌آموز `student.upsert` انجام می‌شود. اگر دانش‌آموز قبلاً وجود داشته باشد، `buildUpdateData` (خطوط 203–212) کمربند فعلی را با `currentBelt.upsert` و `buildBeltData` بازنویسی می‌کند، حتی اگر فقط اطلاعات پروفایل به‌روزرسانی شده باشد (در این مسیر فقط وقتی `belt` تغییر کند `BeltHistory` اضافه می‌شود، خطوط 144–146، ولی `currentBelt` در هر upsert بازنویسی می‌شود). این مسیر `beltDate` را از ورودی bulk می‌گیرد و می‌تواند تاریخ کمربند فعلی را تغییر دهد.
3. **فدراسیون** (`syncOneStudent`, `federation.service.ts:491-505`): اگر کمربند فدراسیون با کمربند فعلی متفاوت باشد، `beltDate` را از `info.issueDate` می‌گیرد، `nextBeltDate` را با `belt.durationMonth` محاسبه می‌کند، `currentBelt` را upsert می‌کند و یک `BeltHistory` جدید می‌سازد. رکوردهای قبلی تاریخچه حذف نمی‌شوند ولی تغییرات فدراسیون می‌توانند کمربند فعلی/تاریخ را بازنویسی کنند.
4. **محاسبه انتظار**: `calculateNextBeltDate` در `belt.service.ts:156-158` تنها `addJalaliMonths(beltDate, durationMonths)` است. `addJalaliMonths` در `date.utils.ts:4-6` از اجزای تاریخ جلالی (`getJalaliParts` و `fromJalaliParts`) استفاده می‌کند؛ منطق تقویم جلالی پروژه موجود است و نیازی به کتابخانه جدید نیست. مدت انتظار همیشه از `durationMonth` خودِ کمربند مقصدِ ارتقا (که پس از ارتقا کمربند فعلی می‌شود) خوانده می‌شود؛ بنابراین در زمان تخصیص یک کمربند، `durationMonth` همان کمربند، انتظار تا ارتقای بعدی را تعیین می‌کند.
5. **CRUD کمربند**: `create` فقط یکتایی نام را بررسی می‌کند؛ `update` یکتایی نام را؛ `setNextBelt` فقط `nextBeltId !== beltId` و وجود کمربند مقصد را بررسی می‌کند (`belt.service.ts:87-111`). هیچ اعتبارسنجی برای چرخه، چند جانشین، تناسب سطح/رتبه/نوع یا قواعد سنی وجود ندارد. `CreateBeltDto` (`create-belt.dto.ts:63-80`) `minAge`/`maxAge` را عدد صحیح اختیاری و `durationMonth` را از مجموعه مقادیر مجاز می‌پذیرد. `CreateBeltExamDto` (`create-belt-exam.dto.ts:42-58`) `beltIds` اجباری دارد و سرویس آن‌ها را به رابطه چندبه‌چند وصل می‌کند.

### ۳-۲) `assignBelt` خط به خط

فایل: `src/modules/student/services/student.service.ts`، خطوط 531–624.

1. **دریافت هدف و کمربند مقصد** (532–534): ابتدا دسترسی به دانش‌آموز از طریق `findOneById` بررسی می‌شود؛ سپس کمربند مقصد با `dto.beltId` از دیتابیس خوانده می‌شود. `dto.beltId` در DTO اجباری است؛ یعنی API یک «کمربند مقصد مشخص» دریافت می‌کند، اما اعتبارسنجی آن صرفاً در ادامه بر اساس سطح/سن/آزمون است، نه یک قاعده صریح «مبدأ → مقصد».
2. **خواندن کمربند فعلی و تاریخ امروز** (536–537): `current = getCurrentBelt(id)` و `today = startOfDay(new UTCDate())`. توجه: مبنا UTC است و `UTCDate` از `@date-fns/utc` استفاده می‌شود؛ تاریخ روز جاری بر اساس UTC محاسبه می‌شود، نه منطقه زمانی محلی ایران/مرورگر.
3. **گیت انتظار بر اساس امروز** (539–542): اگر `current.nextBeltDate > today` باشد، درخواست با پیام «موعد ارتقا نرسیده» رد می‌شود. این گیت برای هر دو مسیر آزمونی و غیرآزمونی اعمال می‌شود.
4. **انتخاب کاندیدهای بعدی با `level + 1`** (544): `findAll({ where: { level: current.belt.level + 1 } })`. `nextBeltId` اصلاً خوانده نمی‌شود. اگر کاندیدی نباشد `NO_NEXT_BELT` برمی‌گردد.
5. **فیلتر سنی** (548–551):
   - اگر `target.birthDate` موجود باشد: `age = differenceInCalendarYears(today, target.birthDate)`.
   - فیلتر: `(b.minAge === null || age >= b.minAge) && (b.maxAge === null || age <= b.maxAge)`.
   - اگر `birthDate` خالی/`null` باشد، `age` برابر `null` می‌شود و **هیچ فیلتر سنی اعمال نمی‌شود** (`eligible = nextBelts`).
   - سن نسبت به `today` محاسبه می‌شود، نه `eventDate` آزمون یا تاریخ کمربند.
6. **بررسی تطابق مقصد با کاندیدهای مجاز** (553–557): اگر مقصد در `eligible` نباشد، `NEXT_BELT_REQUIRED` با نام کاندیدهای مجاز برگردانده می‌شود. اینجا فقط `level + 1` و سن امروز و `minAge`/`maxAge` مقصد لحاظ شده‌اند؛ نوع مسیر (Poom در برابر Dan) و مبدأ به‌صورت صریح بررسی نمی‌شود. در صورت نبود `current` (دانش‌آموز بدون کمربند فعلی)، کل این بلوک رد می‌شود و هر کمربند مقصدی می‌تواند در ادامه بررسی شود.
7. **تشخیص نیاز به آزمون** (562–565): کمربند `RED` خوانده می‌شود و `needsExam = belt.level >= redBelt.level`. یعنی هر مقصد با سطح بزرگ‌تر یا مساوی سطح `RED` (در seed سطح 5) نیازمند `beltExamId` است؛ مقصدهای سطح پایین‌تر (سفید تا آبی) آزمون لازم ندارند.
8. **مسیر آزمونی** (565–585):
   - `dto.beltExamId` الزامی است (`BELT_EXAM_REQUIRED`).
   - آزمون با کمربندهایش خوانده می‌شود (568–571).
   - جنسیت دانش‌آموز باید در `exam.genders` باشد (573).
   - کمربند مقصد باید در `exam.belts` باشد (575).
   - `eventDate = startOfDay(new UTCDate(exam.eventDate))` (577).
   - `eventDate > today` رد می‌شود (`BELT_EXAM_NOT_HELD`، 579)؛ یعنی فقط آزمون‌هایی که تاریخ برگزاریشان گذشته یا امروز است قابل ثبت‌اند و امکان ثبت/test رزرو برای آزمون آینده وجود ندارد.
   - اگر `current.nextBeltDate` موجود باشد، `eventDate < current.nextBeltDate` رد می‌شود (`BELT_EXAM_BEFORE_READY`، 581–583)؛ این تنها نقطه‌ای است که انتظار نسبت به تاریخ آزمون سنجیده می‌شود.
   - `beltDate` نهایی برابر `eventDate` آزمون می‌شود (585)، نه تاریخ ثبت درخواست.
9. **مسیر غیرآزمونی** (586–592):
   - اگر `beltExamId` ارسال شده باشد رد می‌شود (`BELT_EXAM_NOT_REQUIRED`).
   - `dto.beltDate` الزامی است (`BELT_DATE_REQUIRED`).
   - `beltDate = startOfDay(new UTCDate(dto.beltDate.getTime()))`.
   - در DTO فقط `@IsNotFutureDate` روی `beltDate` هست (`assign-belt.dto.ts:12-20`). هیچ بررسی‌ای وجود ندارد که `beltDate` باید `>= current.nextBeltDate` یا `>= current.beltDate` باشد؛ چون گیت مرحله 3 فقط `today >= current.nextBeltDate` را چک می‌کند، یک تاریخ گذشتهٔ دلخواه (حتی قبل از کمربند فعلی یا کمتر از مدت انتظار) می‌تواند برای ارتقای غیرآزمونی پذیرفته شود.
10. **محاسبه موعد بعدی** (594): `nextBeltDate = calculateNextBeltDate(beltDate, belt.durationMonth)`؛ یعنی از تاریخ مؤثر ارتقا (eventDate آزمون یا beltDate ورودی) به علاوه مدت انتظار کمربند مقصد.
11. **تراکنش ثبت** (596–621): `studentCurrentBelt.upsert` با `beltId`, `beltDate`, `nextBeltDate` و سپس `beltHistory.create` با `achievedAt = beltDate` و کمربند مقصد. هیچ حذف یا اصلاح رکورد تاریخی قبلی انجام نمی‌شود؛ ولی هیچ جلوگیری از ثبت تکراری یک کمربند برای یک دانش‌آموز هم وجود ندارد (پس از حذف قید یکتا). خروجی دانش‌آموز بدون include کمربند فعلی برگردانده می‌شود و PWA سپس `student` را revalidate می‌کند.

### ۳-۳) فیلتر دانش‌آموزان واجد شرایط آزمون در Backend

`student.service.ts:368-381`:

```ts
if (query.beltExamId) {
  const exam = await this.beltExamRepository.findOneOrThrow({
    where: { id: query.beltExamId },
    include: { belts: { select: { id: true } } },
  });
  and.push({
    gender: { in: exam.genders },
    currentBelt: {
      nextBeltDate: { lte: exam.eventDate },
      belt: { nextBeltId: { in: exam.belts.map((belt) => belt.id) } },
    },
  });
}
```

نکات قطعی:

- فقط `gender`، `nextBeltDate <= eventDate` و `currentBelt.belt.nextBeltId ∈ exam.belts` بررسی می‌شود.
- **سن در تاریخ آزمون**، `birthDate`، `level`، `rankType`، و قواعد مسیر/شاخه اصلاً بررسی نمی‌شوند.
- **وابستگی به `nextBeltId`**: چون در seed هر کمربند یک `nextBeltId` خطی دارد و زوج‌های Poom/Dan به‌صورت متناوب بر اساس `order` زنجیر شده‌اند، این فیلتر برای آزمون‌هایی که مقصدشان یک شاخه غیرخطی است نتیجه اشتباه می‌دهد. نمونه: `RED.nextBeltId = POOM_1` در زنجیره seed؛ بنابراین آزمونی که `belts = [DAN_1]` باشد هیچ دانش‌آموز `RED` را برنمی‌گرداند، هرچند طبق سن باید `Red → Dan 1` ممکن باشد. همچنین دانش‌آموز `POOM_1` (که `nextBeltId = DAN_1` در زنجیره خطی است) ممکن است به‌اشتباه برای آزمون `DAN_1` واجد شرایط دیده شود، در حالی که مسیر جدید `Poom 1 → Dan 2` است و `Dan 1` مقصد معتبر Poom 1 نیست.
- فیلتر `nextBeltDate <= eventDate` شرط لازم انتظار است، اما باز هم `nextBeltDate` از `durationMonth` زمان ثبت کمربند قبلی آمده و اگر قواعد seed/مدیر عوض شده باشند، با قاعده جدید هم‌گام نیست.
- `GET /student?beltExamId=` فقط یک فیلتر لیست است و در PWA برای فرم تخصیص کمربند، فیلتر آزمون‌ها عمدتاً سمت کلاینت انجام می‌شود (بخش ۳-۵).

### ۳-۴) Seed و داده‌های اولیه

#### `prisma/seed/belts-data.ts` (وضعیت working tree)

| کمربند | `level` | `durationMonth` | `minAge` | `maxAge` | `order` | نکته نسبت به قوانین جدید |
|---|---:|---:|---:|---:|---:|---|
| WHITE | 1 | 2 | — | — | 1 | خارج از قوانین ذکرشده |
| YELLOW | 2 | 3 | — | — | 2 | خارج از قوانین ذکرشده |
| GREEN | 3 | 4 | — | — | 3 | خارج از قوانین ذکرشده |
| BLUE | 4 | 6 | — | — | 4 | `Blue → Red`: 6 ماه درست است (مدت از کمربند مبدأ BLUE خوانده می‌شود) |
| RED | 5 | 9 | 7 | — | 5 | `Blue → Red` حداقل سن 7 درست است؛ انتظار `Red → Poom1/Dan1` 9 ماه درست است |
| POOM_1 | 6 | **12** (در HEAD: 9؛ تغییر uncommitted) | 8 | 15 | 6 | انتظار `Poom1 → ...` در WT 12 مطابق قانون است؛ در HEAD 9 غلط بود؛ `Red → Poom1` سن 8 تا 15 درست است |
| DAN_1 | 6 | **12** (در HEAD: 9؛ تغییر uncommitted) | 15 | — | 7 | انتظار `Dan1 → Dan2` در WT 12 درست است؛ اما `minAge: 15` با شرط «بیش از 15 سال» منطبق نیست (باید حداقل 16/`>15` باشد) |
| POOM_2 | 7 | 24 | 9 | 15 | 8 | `Poom1 → Poom2`: سن 9 تا 15 درست است؛ انتظار `Poom2 → Poom3`: 24 ماه (از POOM_2) درست است |
| DAN_2 | 7 | 24 | 16 | — | 9 | `Poom1 → Dan2` و `Dan1 → Dan2` حداقل 16 درست است؛ انتظار `Dan2 → Dan3`: 24 ماه درست است |
| POOM_3 | 8 | 36 | 11 | 15 | 10 | `Poom2 → Poom3` سن 11 تا 15 درست؛ انتظار `Poom3 → ...`: 36 ماه درست |
| DAN_3 | 8 | 36 | **ندارد** | **18** | 11 | **مغایرت قطعی:** برای `Poom2 → Dan3` و `Dan2 → Dan3` باید حداقل 18 باشد و سقف سنی ندارد؛ نبود `minAge` و وجود `maxAge: 18` باعث می‌شود افراد زیر 18 مجاز شوند و افراد بالای 18 رد شوند |
| POOM_4 | 9 | 48 | 14 | **18** | 12 | حداقل 14 درست؛ اما قانون «از 14 تا زیر 18» یعنی سقف باید exclusive باشد؛ `maxAge: 18` در فیلتر `age <= maxAge` سن 18 را هم مجاز می‌کند |
| DAN_4 | 9 | 48 | 21 | — | 13 | `Poom3 → Dan4` و `Dan3 → Dan4` حداقل 21 درست؛ انتظار `Dan4 → Dan5`: 48 ماه درست |
| DAN_5 | 10 | 60 | 25 | — | 14 | **مغایرت ساختاری/داده‌ای:** `Poom4 → Dan5` حداقل 22 است ولی `Dan4 → Dan5` حداقل 25؛ یک `minAge: 25` روی DAN_5 مسیر Poom4 را برای سنین 22–24 رد می‌کند و قابل تفکیک بر اساس مبدأ نیست |
| DAN_6 | 11 | 72 | 30 | — | 15 | `Dan5 → Dan6`: 60 ماه (از DAN_5) و حداقل 30 درست |
| DAN_7 | 12 | 96 | 36 | — | 16 | `Dan6 → Dan7`: 72 ماه (از DAN_6) و حداقل 36 درست |
| DAN_8 | 13 | 108 | 44 | — | 17 | `Dan7 → Dan8`: 96 ماه (از DAN_7) و حداقل 44 درست؛ `durationMonth`/`minAge` این کمربند مربوط به `Dan8 → Dan9` است که **تأییدنشده** است |
| DAN_9 | 14 | 120 | 53 | — | 18 | `DAN_10` در seed نیست؛ داده‌های این کمربند مربوط به `Dan9 → Dan10` است که **تصمیم کمیته فنی** است و نباید خودکار/حدسی باشد |

نکته: `DAN_10` در `enum BeltName` (خطوط 62–82) وجود دارد ولی در آرایه seed نیست. بنابراین نه create/update آن انجام می‌شود و نه در زنجیره `nextBeltId` قرار می‌گیرد؛ در عین حال PWA برای `dan-9` کمربند بعدی `dan-10` را برمی‌گرداند (`student-belts.ts:154-156`).

نکته مهم درباره semantics: `durationMonth` روی کمربندی است که **مبدأ انتظار بعدی** است. پس تغییر uncommitted `POOM_1`/`DAN_1` به 12 برای انتظارهای `Poom1 → Poom2/Dan2` و `Dan1 → Dan2` صحیح است؛ ولی چون این تغییر در HEAD نیست و seed/دیتابیس ممکن است هنوز مقدار 9 داشته باشند، تا اجرای seed/اصلاح داده، `nextBeltDate` رکوردهای ساخته‌شده با مقدار قدیمی درست نخواهد بود.

#### `prisma/seed/seed.ts`

- خطوط 16–26: برای هر کمربند `prisma.belt.upsert({ where: { name }, update: belt, create: belt })`. چون `update: belt` تمام فیلدهای seed (از جمله `durationMonth`, `minAge`, `maxAge`, `level`, `rankType`, `rank`, `order`, رنگ و ...) را می‌نویسد، **همه ویرایش‌های مدیر روی کمربندهای seed در اجرای بعدی seed پاک می‌شوند**. کمربندهایی که در فایل seed نیستند (مثلاً اگر مدیر `DAN_10` بسازد) حذف نمی‌شوند ولی در `beltMap` این حلقه نیستند.
- خطوط 28–40: تمام `nextBeltId`های کمربندهای seed بر اساس `order` به‌صورت یک زنجیره خطی بازنویسی می‌شوند:
  `WHITE → YELLOW → GREEN → BLUE → RED → POOM_1 → DAN_1 → POOM_2 → DAN_2 → POOM_3 → DAN_3 → POOM_4 → DAN_4 → DAN_5 → DAN_6 → DAN_7 → DAN_8 → DAN_9 → null`.
  این زنجیره نه شاخه‌ای است و نه مسیرهای واقعی Poom/Dan را نشان می‌دهد؛ همچنین هر `nextBeltId` که مدیر تنظیم کرده باشد بازنویسی می‌شود.
- خطوط 42–69: برای آزمون‌ها `findFirst` بر اساس `examNumber` انجام و در صورت وجود `update` یا در غیر این صورت `create` می‌شود. `examData` (خطوط 49–57) شامل `name, examNumber, description, genders, eventPlaces, registerDate, eventDate` است و **`beltIds` ندارد**. در نتیجه:
  - در دیتابیس تازه، آزمون‌های seed با هیچ کمربندی متصل نمی‌شوند و `(exam.belts ?? [])` در PWA خالی است.
  - در اجرای مجدد، فیلدهای اسکالر آزمون‌های seed (از جمله تاریخ‌ها و جنسیت‌ها) با مقادیر فایل بازنویسی می‌شوند؛ ولی رابطه `belts` دست‌نخورده می‌ماند (نه پاک می‌شود و نه اتصال جدیدی اضافه می‌شود).
  - `belt-exams-data.ts` با آرایه‌های `beltIds` (خطوط 10–18، 28–36، 46–54) عملاً در seed استفاده نمی‌شود.

### ۳-۵) PWA: محاسبه و نمایش

1. **`nextStudentBelt` (`src/lib/student-belts.ts:143-160`)**:
   - زنجیره رنگ: `white→yellow→green→blue→red`.
   - از `red`: اگر `age > 0 && age <= 15` باشد `poom-1`، وگرنه `dan-1`.
   - از `poom-1..poom-3`: `poom-N+1`؛ از `poom-4`: **`dan-4`** (اشتباه نسبت به قانون `Poom4 → Dan5`).
   - از `dan-1..dan-9`: `dan-N+1`؛ از `dan-10`: `null`. برای `dan-9`، `dan-10` را پیشنهاد می‌دهد در حالی که چنین کمربندی در seed نیست و قاعده آن «تصمیم کمیته فنی» است.
   - هیچ بررسی سنی برای حداقل‌های Poom/Dan انجام نمی‌شود (مثلاً `Poom1` با سن 8 سال `Poom2` را پیشنهاد می‌دهد؛ `Dan5` با سن 22 سال `Dan6` را با اینکه حداقل 30 است).
   - `ageFromIso` (خطوط 162–172) سن را با `new Date()` امروز مرورگر و مقایسه ماه/روز میلادی محاسبه می‌کند؛ نه تاریخ آزمون و نه تقویم جلالی/منطقه زمانی مشترک با Backend.
2. **فرم تخصیص (`student-belt-form.tsx`)**:
   - خطوط 104–108: `nextKey = nextStudentBelt(currentKey, ageFromIso(profile.birthDate))` و سپس پیدا کردن `nextBeltId` با تطبیق نام (تبدیل `-` به `_`) از لیست کمربندها. این «کمربند بعدی» از قاعده سخت‌کدشده کلاینت می‌آید، نه از پاسخ سرور.
   - خطوط 110–112: نیاز به آزمون وقتی کمربند بعدی `red`، `poom*` یا `dan*` باشد.
   - خطوط 114–132: فیلتر `eligibleExams` سمت کلاینت: جنسیت، وجود نام کمربند بعدی در `exam.belts`، `eventMs <= today` (مرورگر) و `eventMs >= current.nextBeltDate` (اگر موجود باشد). هیچ بررسی سن دانش‌آموز در تاریخ آزمون یا قواعد مسیر وجود ندارد؛ همچنین فراخوانی `new Date().setHours(0,0,0,0)` از ساعت محلی مرورگر استفاده می‌کند.
   - خطوط 133–144: `upcomingExams` برای نمایش آزمون‌های آینده: جنسیت، تطابق نام کمربند و `eventMs > today`. اینجا شرط `nextBeltDate` یا سن/مسیر اعمال نمی‌شود.
   - خطوط 146 به بعد: بسته بودن فرم با `isBeltAssignmentOpen(current)` که در `students-options.ts:144-150` با `new Date()` مرورگر مقایسه می‌کند؛ یعنی گیت UI و گیت Backend ممکن است در مرز شبانه/منطقه زمانی اختلاف داشته باشند.
   - خطوط 250–268: ارسال `beltId` و `beltExamId` (برای آزمونی) یا `beltId` و `beltDate` (برای غیرآزمونی) به `PATCH student/:id/belt`.
3. **پنل کمربند (`student-belt-panel.tsx`)**:
   - خطوط 37–40: محاسبه کمربند بعدی با `nextStudentBelt(currentKey, ageFromIso(birthDate))`.
   - خطوط 42–53: `nextDate`, `startMs`, `daysLeft`, `windowDays`, `percent` با `new Date(assignment.beltDate)` / `Date.now()`. `windowDays` از `nextDate - startMs` محاسبه می‌شود، یعنی مدت انتظار منعکس‌کننده `nextBeltDate` ذخیره‌شده است، نه بازمحاسبه از قواعد فعلی.
   - خطوط 55 و 132–170: `FederationExamRow` آزمون‌ها را با `eventDate >= today - 1 روز`، `eventDate >= nextDate` و تطابق نام کمربند فیلتر می‌کند؛ جنسیت، سن و قواعد مسیر/اعتبار سرور در آن نیست. این نمایش صرفاً UI است و اعتبار نهایی از سرور می‌آید، اما می‌تواند آزمون‌های غیرمجاز/ناموجود را نشان دهد یا آزمون درست را پنهان کند.
4. **فیلتر دانش‌آموزان**: `student-filters.ts:18,26-40` مقدار `exam` را به `beltExamId` نگاشت می‌کند؛ اگر این فیلتر در لیست دانش‌آموزان استفاده شود، نتایج تابع فیلتر ناقص Backend (بخش ۳-۳) و زنجیره خطی `nextBeltId` خواهد بود.
5. **واکشی داده**: `student-api.ts:82-84` کمربندها را با `belt?page=1&take=100&sortBy=level&sortDirection=asc` می‌گیرد؛ `exam-api.ts:8-12` آزمون‌ها را با `page=1&take=100&sortBy=eventDate&sortDirection=desc&includeBelt=true` می‌گیرد. محدودیت `take=100` و صفحه‌بندی در صورت رشد داده‌ها می‌تواند مهم باشد، ولی در مقیاس فعلی احتمالاً کافی است (به‌عنوان ریسک آینده در بخش ۶).

---

## ۴) مقایسه تفصیلی با قوانین اعلام‌شده

راهنما: «قاعده» ستون‌های مدت و سن طبق قوانین جدید است. «Backend» عملکرد فعلی `assignBelt` و داده seed را خلاصه می‌کند؛ «PWA» عملکرد `nextStudentBelt` و فرم/پنل را. در همه مسیرهای آزمونی، Backend علاوه بر موارد ذکرشده این گیت‌ها را دارد: نیاز به `beltExamId` برای مقصد با `level >= RED.level`، تطابق جنسیت، عضویت کمربند مقصد در `exam.belts`، `eventDate <= today`، و `eventDate >= current.nextBeltDate` (اما سن با `today` محاسبه می‌شود). PWA در همه موارد آزمون را سمت کلاینت بر اساس تاریخ امروز مرورگر فیلتر می‌کند و `beltDate`/سن را به سرور می‌فرستد.

| مسیر / قانون | وضعیت Backend فعلی | وضعیت PWA فعلی | نتیجه |
|---|---|---|---|
| **Blue → Red** — 6 ماه کامل، حداقل سن 7 | کاندید `level 5` از BLUE؛ `RED.minAge = 7` و `BLUE.durationMonth = 6`؛ `nextBeltDate` از BLUE درست است. سن با `today` نه `eventDate`؛ `RED` نیازمند آزمون است. | `blue → red`؛ `needsExam` بله؛ سن هیچ نقشی ندارد؛ فیلتر آزمون با تاریخ امروز مرورگر و `nextBeltDate` است. | **مقدار مدت/حداقل سن در seed درست است، اما مبنای سن غلط است (امروز به‌جای تاریخ آزمون).** در PWA سن اصلاً بررسی نمی‌شود و تصمیم نهایی به Backend واگذار شده. |
| **Red → Poom 1** — 9 ماه کامل، سن 8 تا 15 | `RED.durationMonth = 9` درست است؛ `POOM_1.minAge = 8`, `maxAge = 15` درست است؛ کاندید level 6 شامل POOM_1 و DAN_1 است. سن با `today`؛ اگر `birthDate` خالی باشد فیلتر سنی کاملاً حذف می‌شود. | از `red`: اگر `age > 0 && age <= 15` باشد `poom-1`؛ حداقل سن 8 بررسی نمی‌شود (مثلاً سن 6 هم poom-1 می‌گیرد) و سن امروز مرورگر است. | **شکاف:** مبنای سن غلط؛ در PWA حداقل 8 اعمال نمی‌شود؛ در Backend نبود `birthDate` سن را دور می‌زند. |
| **Red → Dan 1** — 9 ماه کامل، سن بیشتر از 15 (حداقل 16) | `RED.durationMonth = 9`؛ کاندید level 6 شامل DAN_1؛ اما `DAN_1.minAge = 15` است، پس سن 15 هم می‌تواند Dan1 بگیرد. سن با `today`. | از `red`: هر سن `> 15` (و همچنین `age === 0` وقتی تاریخ تولد نامعتبر/خالی باشد) `dan-1` می‌شود. | **نقص قطعی داده/اعتبارسنجی:** شرط «بیش از 15» با `minAge: 15` اعمال نمی‌شود؛ در PWA حالت `age = 0` نیز به Dan1 نگاشت می‌شود. |
| **Poom 1 → Poom 2** — 12 ماه کامل، سن 9 تا 15 | انتظار از `POOM_1.durationMonth` خوانده می‌شود: در working tree 12 (در HEAD 9)؛ کاندید level 7 شامل POOM_2 و DAN_2؛ `POOM_2.minAge = 9`, `maxAge = 15`؛ سن با `today`. | `poom-1 → poom-2` بدون بررسی سن؛ حداقل 9/حداکثر 15 اعمال نمی‌شود؛ سن امروز. | **مدت در WT درست (ولی uncommitted)؛ در دیتابیس/HEAD ممکن است 9 باشد.** PWA حداقل/حداکثر سن را اعمال نمی‌کند؛ مبنای سن غلط. |
| **Poom 1 → Dan 2** — 12 ماه کامل، حداقل سن 16 | کاندید level 7 شامل DAN_2 با `minAge = 16`؛ مدت از POOM_1 (WT 12)؛ سن با `today`. | `nextStudentBelt` هیچ شاخه‌ای از Poom1 به Dan2 ندارد و همیشه `poom-1 → poom-2` است. | **نقص قطعی UI/Backend:** PWA مسیر `Poom1 → Dan2` را ارائه نمی‌دهد؛ Backend فقط در صورت ارسال مستقیم API ممکن است بپذیرد؛ قواعد شاخه‌ای در مدل نیست. |
| **Dan 1 → Dan 2** — 12 ماه کامل، حداقل سن 16 | مدت از `DAN_1` (WT 12، HEAD 9)؛ کاندید level 7 شامل DAN_2 با `minAge = 16`؛ سن با `today`. | `dan-1 → dan-2`؛ سن/حداقل 16 بررسی نمی‌شود. | **مدت WT درست ولی uncommitted؛ مسیر و حداقل سن در seed منطبق است اما مبنای سن امروز است و PWA حداقل سن را چک نمی‌کند.** |
| **Poom 2 → Poom 3** — 24 ماه کامل، سن 11 تا 15 | `POOM_2.durationMonth = 24`؛ کاندید level 8 شامل POOM_3 و DAN_3؛ `POOM_3.minAge = 11`, `maxAge = 15`؛ سن با `today`. | `poom-2 → poom-3` بدون بررسی سن. | **مدت/بازه سن seed درست است؛ اما مبنای سن امروز است و PWA بازه سن را اعمال نمی‌کند.** |
| **Poom 2 → Dan 3** — 24 ماه کامل، حداقل سن 18 | `POOM_2.durationMonth = 24`؛ کاندید level 8 شامل DAN_3؛ اما `DAN_3` در seed **`minAge` ندارد** و `maxAge = 18` دارد. | هیچ مسیر `poom-2 → dan-3` در PWA وجود ندارد؛ همیشه `poom-3` پیشنهاد می‌شود. | **نقص قطعی داده و UI:** DAN_3 باید حداقل 18 و بدون سقف باشد؛ PWA این شاخه را پشتیبانی نمی‌کند. |
| **Dan 2 → Dan 3** — 24 ماه کامل، حداقل سن 18 | `DAN_2.durationMonth = 24`؛ کاندید level 8 شامل DAN_3 (min ندارد، max 18) و POOM_3؛ سن با `today`. | `dan-2 → dan-3` بدون بررسی سن؛ PWA شاخه `Dan2 → Dan3` را نشان می‌دهد. | **نقص قطعی داده:** DAN_3 فاقد حداقل 18 است و سقف 18 نادرست دارد؛ در نتیجه سن زیر 18 پذیرفته و سن بالای 18 رد می‌شود. همچنین کاندید POOM_3 در Backend از سطح می‌آید (در صورت سن <=15). |
| **Poom 3 → Poom 4** — 36 ماه کامل، سن 14 تا زیر 18 | `POOM_3.durationMonth = 36`؛ کاندید level 9 شامل POOM_4 و DAN_4؛ `POOM_4.minAge = 14`, `maxAge = 18`؛ فیلتر `age <= maxAge` سن 18 را هم می‌پذیرد. | `poom-3 → poom-4` بدون بررسی سن. | **نقص قطعی در مرز سن:** «زیر 18» باید سقف exclusive داشته باشد ولی `maxAge = 18` و مقایسه `<=` سن 18 را مجاز می‌کند. مبنای امروز و نبود بررسی در PWA نیز پابرجاست. |
| **Poom 3 → Dan 4** — 36 ماه کامل، حداقل سن 21 | `POOM_3.durationMonth = 36`؛ کاندید level 9 شامل DAN_4 با `minAge = 21`؛ سن با `today`. | PWA هیچ مسیر `poom-3 → dan-4` ندارد؛ `poom-4` پیشنهاد می‌شود. | **نقص قطعی UI/مدل:** مسیر Dan4 از Poom3 پشتیبانی نمی‌شود؛ داده DAN_4 (حداقل 21) با قاعده هم‌خوان است؛ مبنای سن غلط است. |
| **Dan 3 → Dan 4** — 36 ماه کامل، حداقل سن 21 | `DAN_3.durationMonth = 36`؛ کاندید level 9 شامل DAN_4 (min 21) و **POOM_4** (min 14, max 18)؛ به‌علت استفاده از `level + 1` و نبود قاعده مسیر، دارندگان Dan3 زیر 18 می‌توانند POOM_4 را هم به‌عنوان کاندید ببینند/ثبت کنند. | `dan-3 → dan-4`؛ سن بررسی نمی‌شود؛ گزینه‌های مسیر از سرور نمی‌آید. | **نقص قطعی منطق مسیر:** کاندیدهای هم‌سطح بدون بررسی مبدأ/مقصد؛ مبنای سن امروز؛ عدم تطابق UI و Backend. |
| **Poom 4 → Dan 5** — 48 ماه کامل، حداقل سن 22 | `POOM_4.durationMonth = 48`؛ از level 9 کاندید level 10 یعنی DAN_5 با `minAge = 25` (به‌خاطر مسیر Dan4→Dan5). پس ورزشکار 22 تا 24 سال رد می‌شود. | `nextStudentBelt("poom-4", ...)` مقدار **`dan-4`** را برمی‌گرداند (نه Dan5)؛ این با Backend و قانون جدید مغایر است. | **نقص قطعی چندلایه:** (1) PWA مقصد را `Dan4` می‌گیرد؛ (2) Backend از level+1 به Dan5 می‌رسد ولی `minAge: 25` مسیر Poom4 با حداقل 22 را نقض می‌کند؛ (3) مدل تک‌مقدار `minAge` نمی‌تواند 22 و 25 را بر اساس مبدأ تفکیک کند. |
| **Dan 4 → Dan 5** — 48 ماه کامل، حداقل سن 25 | `DAN_4.durationMonth = 48`؛ کاندید level 10 یعنی DAN_5 با `minAge = 25`؛ مسیر و داده این حالت درست است؛ سن با `today` نه `eventDate`. | `dan-4 → dan-5`؛ سن حداقل 25 بررسی نمی‌شود. | **داده و مدت این مسیر درست است (به‌جز مبنای سن امروز و نبود بررسی سن در PWA).** |
| **Dan 5 → Dan 6** — 60 ماه کامل، حداقل سن 30 | `DAN_5.durationMonth = 60`؛ کاندید level 11 یعنی DAN_6 با `minAge = 30`؛ سن با `today`. | `dan-5 → dan-6`؛ حداقل 30 در PWA بررسی نمی‌شود. | **داده/مدت درست؛ مبنای سن غلط و PWA بازه سن را اعمال نمی‌کند.** |
| **Dan 6 → Dan 7** — 72 ماه کامل، حداقل سن 36 | `DAN_6.durationMonth = 72`؛ کاندید level 12 یعنی DAN_7 با `minAge = 36`؛ سن با `today`. | `dan-6 → dan-7`؛ حداقل 36 در PWA بررسی نمی‌شود. | **داده/مدت درست؛ مبنای سن غلط و PWA بازه سن را اعمال نمی‌کند.** |
| **Dan 7 → Dan 8** — 96 ماه کامل، حداقل سن 44 | `DAN_7.durationMonth = 96`؛ کاندید level 13 یعنی DAN_8 با `minAge = 44`؛ سن با `today`. | `dan-7 → dan-8`؛ حداقل 44 در PWA بررسی نمی‌شود. | **داده/مدت درست؛ مبنای سن غلط و PWA بازه سن را اعمال نمی‌کند.** |
| **Dan 8 → Dan 9** — طبق نمودار فدراسیون باید بررسی شود | seed دارای `DAN_8.durationMonth = 108` و `DAN_9.minAge = 53` است؛ Backend از level 13 به level 14 می‌رود. | `dan-8 → dan-9`. | **غیرقابل تأیید در این ممیزی:** مقدار 108/53 در فایل seed وجود دارد ولی سند فدراسیون ارائه نشده؛ نباید به‌عنوان قاعده تأییدشده فرض شود. نیازمند تأیید فدراسیون و سپس اصلاح/تثبیت. |
| **Dan 9 → Dan 10** — تصمیم کمیته فنی | `DAN_10` در enum هست ولی در seed نیست؛ level 14 → level 15 وجود ندارد (مگر مدیر ساخته باشد). `nextBeltId` زنجیره seed برای DAN_9 `null` است. | `dan-9 → dan-10` به‌صورت خودکار پیشنهاد می‌شود؛ اگر Dan10 در لیست نباشد `nextBeltId` تعریف‌نشده می‌ماند. | **نقص قطعی طراحی:** تصمیم کمیته فنی نباید با ارتقای خودکار level+1 یا پیشنهاد PWA انجام شود؛ نیازمند فرایند دستی/تأیید کمیته و کمربند DAN_10 مدیریت‌شده است. |

### نکات تکمیلی مقایسه

- **White → Yellow / Yellow → Green / Green → Blue**: در قوانین جدید این انتقال‌ها ذکر نشده‌اند، اما کد فعلی آن‌ها را خطی و با `durationMonth` کمربند مبدأ (2/3/4) و بدون حداقل/حداکثر سن انجام می‌دهد (seed). این بخش خارج از قواعد جدید است و باید در طراحی جدید صریحاً حفظ یا بازتعریف شود.
- **سن 15 در مرز Red**: قانون جدید `Red → Poom 1` را برای سن 8–15 و `Red → Dan 1` را برای سن `> 15` تعیین کرده؛ بنابراین سن 15 باید فقط Poom1 را مجاز کند. `DAN_1.minAge = 15` فعلی این مرز را می‌شکند. PWA مرز را درست (`<=15` → Poom1) پیاده کرده ولی حداقل 8 و مبنای تاریخ آزمون را ندارد.
- **مبنای سن**: تمام ردیف‌ها با سن `today` در Backend و امروز مرورگر در PWA محاسبه می‌شوند؛ این یک انحراف سیستماتیک از قانون «سن در تاریخ آزمون» است، نه یک باگ موردی.
- **مبنای انتظار**: `nextBeltDate` در زمان تخصیص کمربند با `durationMonth` همان کمربند ذخیره می‌شود. برای مسیرهای آزمونی، `eventDate >= nextBeltDate` بررسی می‌شود که از نظر مفهوم به تاریخ آزمون نزدیک است، اما (الف) گیت `nextBeltDate > today` عملاً ثبت/test را تا رسیدن موعد قفل می‌کند و (ب) `nextBeltDate` می‌تواند با تغییر `durationMonth` قدیمی/seed‌شده هم‌گام نباشد. برای مسیر غیرآزمونی، `beltDate` ورودی در برابر `nextBeltDate` اعتبارسنجی نمی‌شود.
- **`durationMonth` مسیرهای شاخه‌ای**: در قوانین اعلام‌شده، مدت انتظار برای شاخه‌های یک مبدأ یکسان است (مثلاً Poom1→Poom2 و Poom1→Dan2 هر دو 12؛ Poom2→Poom3/Dan3 هر دو 24؛ Poom3→Poom4/Dan4 هر دو 36؛ Poom4→Dan5 و Dan4→Dan5 هر دو 48)، بنابراین فعلاً نگه‌داشتن مدت روی کمربند مبدأ تصادفاً برای مدت کافی است. اما **سن** برای مقصد Dan5 بین دو مبدأ متفاوت است (22 در برابر 25)؛ و در آینده ممکن است مدت هم بین شاخه‌ها متفاوت شود. مدل فعلی نمی‌تواند این تفاوت‌ها را بیان کند.

---

## ۵) نقص‌ها و تعارض‌های قطعی (با شواهد کد)

موارد این بخش بر اساس کد و فایل‌های فعلی قطعی هستند. «قطعی» به معنای وجود رفتار/داده مشاهده‌شده در کد است؛ لزوماً به معنای نقض قانون جدید در همه سناریوها نیست، ولی در موارد ذکرشده با قوانین اعلام‌شده یا با انسجام درونی سیستم تعارض دارد.

### ۵-۱) استفاده از `level + 1` به‌جای مسیر مبدأ → مقصد (ساختاری)

- شاهد: `student.service.ts:544` کاندیدها را با `where: { level: current.belt.level + 1 }` می‌گیرد؛ `nextBeltId` در `assignBelt` استفاده نمی‌شود.
- پیامد: مدل `Belt.nextBeltId` (یک جانشین) و `level` گروهی نمی‌توانند مسیرهای شاخه‌ای واقعی را کنترل کنند. هر مقصد هم‌سطح (مثلاً `POOM_4` و `DAN_4` در level 9) بسته به سن می‌تواند از مبدأ غیرمرتبط (مثلاً `DAN_3` به‌جای `POOM_3`) نیز وارد شود. قاعده‌ای مانند «`Poom 4 → Dan 5` با حداقل 22» و «`Dan 4 → Dan 5` با حداقل 25» با یک `minAge` روی DAN_5 قابل اعمال نیست.
- وضعیت: **نقص قطعی معماری/منطق** برای قوانین شاخه‌ای جدید.

### ۵-۲) محاسبه سن با تاریخ امروز در Backend

- شاهد: `student.service.ts:537` (`today = startOfDay(new UTCDate())`) و `548` (`differenceInCalendarYears(today, target.birthDate)`). سن در فیلتر `eligible` (550) با همین `today` اعمال می‌شود؛ `eventDate` آزمون در 577 خوانده می‌شود ولی برای سن استفاده نمی‌شود.
- پیامد: اگر ورزشکار در تاریخ آزمون 15 ساله بوده و هنگام ثبت ارتقا (بعداً) 16 ساله شده باشد، Backend او را برای `Dan 1` واجد شرایط می‌بیند؛ برعکس، ورزشکار 7 ساله در تاریخ آزمون که اکنون 8 ساله است ممکن است برای `Poom 1` مجاز شود. در `Poom 4 → Poom ...` و مرزهای 15/18/21/22/25/30/44 نیز همین خطا رخ می‌دهد.
- وضعیت: **نقص قطعی** (مستقیماً خلاف «سن در تاریخ آزمون»).

### ۵-۳) محاسبه سن با تاریخ امروز مرورگر در PWA

- شاهد: `src/lib/student-belts.ts:162-172` (`const today = new Date()` و مقایسه ماه/روز میلادی؛ بدون پارامتر تاریخ آزمون)؛ استفاده در `student-belt-form.tsx:104` و `student-belt-panel.tsx:39`.
- پیامد: UI کمربند بعدی و نمایش پیشرفت/آزمون را بر اساس سن امروز مرورگر تعیین می‌کند. این هم با قانون جدید و هم با Backend (که UTC امروز را مبنا می‌گیرد) در مرز روز/سال و در ثبت دیرهنگام آزمون اختلاف دارد. همچنین مرورگر کاربر می‌تواند ساعت/منطقه زمانی متفاوت از سرور داشته باشد.
- وضعیت: **نقص قطعی**.

### ۵-۴) نبود اعتبارسنجی سن در PWA و اختلاف قواعد سخت‌کدشده

- شاهد: `student-belts.ts:143-160`:
  - برای `red` فقط `age > 0 && age <= 15` → `poom-1` و در غیر این صورت `dan-1` (حداقل 8 بررسی نمی‌شود؛ `age = 0` ناشی از تاریخ تولد نامعتبر/خالی → `dan-1`).
  - برای `poom-1..poom-3` فقط شماره بعدی؛ بدون بررسی حداقل/حداکثر سن و بدون شاخه `Dan` (`Poom 1 → Dan 2`، `Poom 2 → Dan 3`، `Poom 3 → Dan 4` هرگز پیشنهاد نمی‌شوند).
  - برای `poom-4` → **`dan-4`** در حالی که قانون `Poom 4 → Dan 5` است و Backend با level+1 از level 9 به level 10 (`DAN_5`) می‌رسد.
  - برای `dan-1..dan-9`، `dan-N+1` بدون بررسی حداقل سن؛ `dan-9 → dan-10` به‌صورت خودکار.
- وضعیت: **نقص قطعی و اختلاف مستقیم PWA/Backend/قانون**.

### ۵-۵) داده‌های نادرست/ناقص seed در کمربندها

شواهد: `prisma/seed/belts-data.ts` (working tree) خطوط 50–149 و 186–210؛ `git diff` نشان می‌دهد فقط `durationMonth` های `POOM_1` و `DAN_1` از 9 به 12 تغییر کرده است.

1. **`DAN_1.minAge = 15`** (خط 71): قانون `Red → Dan 1` را «بیش از 15» می‌داند؛ حداقل باید 16 باشد. در نتیجه سن 15 هم می‌تواند Dan1 بگیرد (به‌خصوص در Backend و در PWA اگر سن محاسبه‌شده 15 باشد PWA poom1 را انتخاب می‌کند ولی API مستقیم/Backend Dan1 را نمی‌بندد).
2. **`DAN_3` بدون `minAge` و با `maxAge = 18`** (خطوط 113–123): برای هر دو مسیر `Poom2 → Dan3` و `Dan2 → Dan3` قانون حداقل 18 دارد و هیچ سقفی ذکر نشده؛ فقدان `minAge` باعث پذیرش زیر 18 و `maxAge: 18` باعث رد سنین بالای 18 می‌شود.
3. **`POOM_4.maxAge = 18`** (خط 134): قانون «14 تا زیر 18» است؛ فیلتر `age <= maxAge` سن 18 را می‌پذیرد، بنابراین سقف باید exclusive (مثلاً `maxAgeExclusive = 18`) یا در صورت حفظ داده، maxAge = 17 باشد.
4. **`DAN_5.minAge = 25`** (خط 158): برای مسیر `Dan4 → Dan5` درست است ولی مسیر `Poom4 → Dan5` حداقل 22 دارد؛ چون سن روی خود DAN_5 است، ورزشکار Poom4 با سن 22–24 به‌اشتباه رد می‌شود.
5. **`DAN_10` در seed نیست** (آرایه تا `DAN_9` در خط 209–210 تمام می‌شود): در حالی که enum `DAN_10` (schema خط 81) وجود دارد. PWA `dan-10` را پیشنهاد می‌دهد ولی Backend/seed آن را ندارد.
6. **مقادیر `DAN_8`/`DAN_9`** (خطوط 193–206): `DAN_8.durationMonth = 108` و `DAN_9.minAge = 53` در فایل هستند، ولی قاعده `Dan8 → Dan9` در صورت مسئله «باید بررسی شود» و `Dan9 → Dan10` «تصمیم کمیته فنی» است. این مقادیر نباید تأییدشده تلقی شوند؛ نیازمند بررسی فدراسیون/کمیته هستند.
7. **تغییر uncommitted `POOM_1`/`DAN_1`**: در working tree `durationMonth` 12 است (مطابق انتظار 12 ماهه مسیرهای بعد از Poom1/Dan1)، اما در HEAD 9 است و در صورت اجرای seed از commit قبلی/دیتابیس موجود، مقدار 12 اعمال نشده است. این یک **ریسک قطعی وضعیت مخزن** است، نه تأیید اصلاح.

### ۵-۶) بازنویسی داده‌های مدیر توسط seed و اتصال نادرست/ناقص آزمون‌ها

- شاهد:
  - `prisma/seed/seed.ts:19-40`: `belt.upsert` با `update: belt` همه فیلدهای کمربند را بازنویسی می‌کند و سپس `nextBeltId` همه کمربندها را به‌صورت خطی می‌چیند.
  - `prisma/seed/seed.ts:49-68`: `examData` فاقد `beltIds` است؛ `belt-exams-data.ts` دارای `beltIds` (خطوط 10–18، 28–36، 46–54) است ولی seed آن را مصرف نمی‌کند.
- پیامدها:
  - هر بار اجرای seed، ویرایش‌های مدیر روی کمربندهای seed (از جمله `minAge`/`maxAge`/`durationMonth`/رنگ/سطح و `nextBeltId`) را بازنویسی می‌کند. `DAN_10` اگر توسط مدیر ساخته شود حذف نمی‌شود ولی در زنجیره seed شرکت داده نمی‌شود.
  - در دیتابیس تازه، هیچ آزمون seedشده‌ای کمربند متصل ندارد؛ در نتیجه PWA هیچ آزمونی را برای کمربندها پیدا نمی‌کند و Backend نیز در `assignBelt` با `BELT_EXAM_BELT_MISMATCH` رد می‌کند (مگر اینکه مدیر دستی اتصال دهد).
  - در اجرای مجدد، فیلدهای اسکالر آزمون‌های seed (نام، تاریخ، جنسیت، مکان) بازنویسی می‌شوند ولی رابطه `belts` دست‌نخورده می‌ماند؛ این رفتار ناهمگون با «عدم بازنویسی داده مدیر» است.
- وضعیت: **نقص قطعی** (به‌ویژه برای درخواست «seed داده مدیر را overwrite نکند»).

### ۵-۷) زنجیره خطی `nextBeltId` و فیلتر ناقص `GET /student?beltExamId=`

- شاهد 1: `seed.ts:28-40` زنجیره را به‌صورت `... RED → POOM_1 → DAN_1 → POOM_2 → DAN_2 ...` می‌سازد (بر اساس `order` در `belts-data.ts`).
- شاهد 2: `student.service.ts:368-381` فیلتر را با `belt: { nextBeltId: { in: exam.belts } }` و `nextBeltDate <= exam.eventDate` و `gender` می‌سازد؛ هیچ شرط سنی/مسیر/نوع رتبه ندارد.
- پیامدها:
  - برای آزمون `DAN_1`، دانش‌آموز `RED` (که طبق قانون با سن >15 می‌تواند Dan1 بگیرد) پیدا نمی‌شود چون `RED.nextBeltId` به `POOM_1` است؛ در عوض ممکن است دانش‌آموز `POOM_1` پیدا شود چون `POOM_1.nextBeltId` به `DAN_1` است، در حالی که مسیر جدید `Poom1 → Dan2` است.
  - برای `Poom1 → Dan2`، `POOM_1.nextBeltId = DAN_1` است نه DAN_2؛ فیلتر آزمون DAN_2 دانش‌آموز Poom1 را از دست می‌دهد (در زنجیره `POOM_2.nextBeltId = DAN_2` است!).
  - فیلتر سنی ندارد و می‌تواند دانش‌آموز کم‌سن/پرجن را در لیست واجد شرایط آزمون قرار دهد؛ همچنین `nextBeltDate` ذخیره‌شده ممکن است با قاعده جدید هم‌خوان نباشد.
- وضعیت: **نقص قطعی** (نتایج نادرست فیلتر وابسته به seed خطی).

### ۵-۸) نبود اعتبارسنجی تاریخ مؤثر در ارتقای غیرآزمونی و گیت تاریخ امروز

- شاهد: `student.service.ts:539-542` فقط `current.nextBeltDate > today` را رد می‌کند؛ در مسیر غیرآزمونی (586–592) `dto.beltDate` فقط `@IsNotFutureDate` دارد (`assign-belt.dto.ts:12-20`) و هیچ قیدی ندارد که `beltDate >= current.nextBeltDate` یا `beltDate >= current.beltDate` باشد.
- پیامد: پس از رسیدن موعد امروز، مدیر/مربی می‌تواند ارتقای غیرآزمونی را با تاریخ مؤثر دلخواه در گذشته (حتی قبل از کمربند فعلی یا با فاصله کمتر از مدت انتظار) ثبت کند؛ این تاریخ سپس مبنای `nextBeltDate` بعدی و رکورد `BeltHistory` می‌شود و می‌تواند داده زمانی را مخدوش کند.
- نکته دوم: گیت `nextBeltDate > today` در ابتدای `assignBelt` باعث می‌شود حتی برای آزمونی که `eventDate` آن در گذشته است و شرط `eventDate >= nextBeltDate` را دارد، تا وقتی `today < nextBeltDate` نتوان ثبت کرد (طبیعتاً اگر `eventDate >= nextBeltDate` و `eventDate <= today` باشد، از `today >= nextBeltDate` نتیجه می‌شود؛ اما گیت مستقل است و در حالت آزمون آینده، ثبت/برنامه‌ریزی را غیرممکن می‌کند). همچنین `eventDate <= today` (خط 579) اجازه ثبت آزمون آینده را نمی‌دهد؛ اینکه این عمدی است یا نه نیازمند تأیید محصول است (بخش ۶).
- وضعیت: **نقص قطعی برای تاریخ غیرآزمونی**؛ رفتار آزمون آینده **نیازمند تصمیم محصول** است.

### ۵-۹) نبود قاعده صریح مبدأ → مقصد در `assignBelt` و پذیرش مقصد دلخواه در نبود کمربند فعلی

- شاهد: `assignBelt` ابتدا کمربند مقصد را از `dto.beltId` می‌خواند (534) و اعتبارسنجی را فقط با `eligible` (سطح+سن امروز) در صورت وجود `current` انجام می‌دهد (539–558). اگر `current` وجود نداشته باشد، این بلوک اجرا نمی‌شود و فقط شرط نیاز به آزمون (`belt.level >= redBelt.level`) و اعتبارسنجی آزمون/تاریخ باقی می‌ماند.
- پیامد:
  - API «کمربند مقصد مشخص» را دریافت می‌کند ولی مسیر مبدأ→مقصد را بررسی نمی‌کند؛ صرفاً سطح و سن و عضویت آزمون را می‌سنجد. در نتیجه ترکیب‌های غیرمعتبر هم‌سطح (مانند `Dan 3 → Poom 4`) می‌توانند در صورت تطابق سن امروز و عضویت آزمون پذیرفته شوند.
  - برای دانش‌آموز بدون کمربند فعلی، هر کمربند سطح بالا (مشروط به آزمون) یا سطح پایین (بدون آزمون) با تاریخ دلخواه گذشته قابل تخصیص است؛ اگر این برای ثبت اولیه/اصلاح مدیر لازم است باید مسیر و مجوز جداگانه داشته باشد، وگرنه دور زدن قواعد است.
- وضعیت: **نقص قطعی اعتبارسنجی**؛ وجود سناریوی بدون کمربند فعلی در داده واقعی نیازمند بررسی است (بخش ۶).

### ۵-۱۰) دور زدن فیلتر سنی در نبود `birthDate`

- شاهد: `student.service.ts:548-551`: اگر `target.birthDate` falsy باشد `age = null` و `eligible = nextBelts` بدون فیلتر سنی.
- پیامد: در صورت وجود دانش‌آموز با تاریخ تولد خالی/نامعتبر (یا اگر مسیر ایجاد/ایمپورت چنین داده‌ای را اجازه دهد)، تمام قواعد `minAge`/`maxAge` بی‌اثر می‌شوند. در PWA نیز `ageFromIso` برای تاریخ خالی `0` برمی‌گرداند و `red → dan-1` می‌شود.
- وضعیت: **نقص قطعی کد** (بسته به اینکه داده null در دیتابیس ممکن باشد؛ `birthDate` در DTOهای ایجاد اجباری است ولی در تایپ سرویس fallback وجود دارد و باید در داده موجود بررسی شود).

### ۵-۱۱) `nextBeltDate` ذخیره‌شده می‌تواند با قاعده جاری ناهم‌خوان شود

- شاهد: `nextBeltDate` در زمان ایجاد/تغییر کمربند در `buildBeltData` (student.service.ts:236)، `assignBelt` (594) و `syncOneStudent` (federation.service.ts:500) از `durationMonth` لحظه‌ای محاسبه و ذخیره می‌شود. خواندن‌ها (از جمله فیلتر `beltExamId` و نمایش PWA) به همین مقدار ذخیره‌شده تکیه دارند.
- پیامد: تغییر `durationMonth` توسط مدیر/seed (مثل تغییر uncommitted `POOM_1`/`DAN_1` از 9 به 12) رکوردهای قبلی را اصلاح نمی‌کند؛ `nextBeltDate` قدیمی باقی می‌ماند و هم فیلتر و هم UI و هم پیشرفت درصدی بر مبنای قدیمی کار می‌کنند. همچنین اگر بعداً قواعد مسیرمحور شوند، یک `nextBeltDate` واحد برای چند مقصد ممکن ممکن است کافی نباشد.
- وضعیت: **نقص قطعی طراحی داده** (نیازمند سیاست بازمحاسبه/محاسبه پویا یا نسخه‌بندی قاعده).

### ۵-۱۲) اختلاف فیلتر آزمون PWA با سرور و با قاعده جدید

- شاهد: `student-belt-form.tsx:114-132` آزمون‌های واجد شرایط را سمت کلاینت با `eventMs <= today`، `eventMs >= readyMs`، جنسیت و نام کمربند فیلتر می‌کند؛ `student-belt-panel.tsx:132-170` برای نمایش آزمون‌های آینده تقریباً فقط تاریخ/نام کمربند را می‌سنجد. هیچ‌کدام سن در تاریخ آزمون یا مسیر معتبر را چک نمی‌کنند.
- پیامد: ممکن است PWA آزمونی را قابل انتخاب نشان دهد که Backend به‌دلیل سن/مسیر/عضویت آزمون رد می‌کند؛ یا آزمون معتبری را که `beltId` نام متفاوتی دارد/در `exam.belts` متفاوت است نشان ندهد. `FederationExamRow` حتی جنسیت را هم بررسی نمی‌کند و آزمون آینده بدون شرط `nextBeltDate`/سن نمایش می‌دهد.
- وضعیت: **نقص قطعی هم‌راستایی**.

### ۵-۱۳) تاریخچه و مسیرهای ورودی داده

- شاهد: `createBulk` (student.service.ts:91-165، به‌ویژه 203–212) برای دانش‌آموز موجود `currentBelt` را با `buildUpdateData` upsert می‌کند (حتی اگر کمربند تغییر نکند، `beltDate`/`nextBeltDate` از ورودی بازنویسی می‌شود) و در صورت تغییر کمربند `BeltHistory` اضافه می‌کند (144–146). `federation.service.ts:491-505` نیز در صورت تفاوت کمربند، `currentBelt` را upsert و تاریخچه جدید اضافه می‌کند.
- پیامد: اگرچه رکوردهای قبلی `BeltHistory` حذف نمی‌شوند، کمربند فعلی/تاریخ کمربند و در نتیجه مبنای ارتقا می‌توانند با import گروهی یا همگام‌سازی فدراسیون بازنویسی شوند. با الزام «تاریخچه موجود بازنویسی یا بازسازی نشود»، این مسیرها باید کنترل/حسابرسی شوند. همچنین `BeltHistory` قید یکتای `(studentId, beltId)` را از دست داده و امکان ثبت تکراری وجود دارد.
- وضعیت: **رفتار قطعی کد**؛ میزان تعارض با الزام محصولی نیازمند تأیید نحوه ورود داده و معنی «بازنویسی تاریخچه» است (در بخش ۶ نیز آمده).

---

## ۶) مسائل احتمالی و موارد نیازمند تأیید (غیرقطعی)

موارد زیر یا به داده واقعی/سیاست محصول وابسته‌اند یا سند فدراسیون برایشان ارائه نشده است. این بخش با بخش ۵ (نقص‌های قطعی کد) تفکیک شده است.

1. **قواعد `Dan 8 → Dan 9` و `Dan 9 → Dan 10`:** در صورت مسئله آمده `Dan 8 → Dan 9` باید از نمودار فدراسیون بررسی شود و `Dan 9 → Dan 10` تصمیم کمیته فنی است. هیچ سند یا جدول رسمی در ورودی این ممیزی نبود. مقادیر فعلی seed (`DAN_8.durationMonth = 108`, `DAN_9.minAge = 53`) و فیلتر خودکار level+1 **نباید** به‌عنوان قاعده تأییدشده استفاده شوند. نیاز به دریافت نمودار رسمی و تعریف فرایند کمیته فنی (مجوز، مستندات، نقش تأییدکننده) وجود دارد.
2. **معنی دقیق «سن در تاریخ آزمون» و مرزهای سنی:** فرض واضح است که سن در `BeltExam.eventDate` محاسبه می‌شود، ولی باید تأیید شود:
   - «بیشتر از 15» دقیقاً یعنی حداقل 16 در تاریخ آزمون؛
   - «تا زیر 18 سال» برای `Poom 4` یعنی سقف exclusive (سن 17 مجاز، 18 غیرمجاز)؛
   - بازه‌های 8–15، 9–15، 11–15، 14–زیر 18 آیا هر دو سر inclusive هستند؛
   - نحوه محاسبه سن در تقویم جلالی/سال کبیسه و اگر تاریخ تولد در `birthDate` به میلادی ذخیره شده چگونه به سن شمسی/تقویمی تبدیل شود. توصیه می‌شود محاسبه در سرور با یک تابع واحد و بر اساس `eventDate` انجام شود.
3. **معنی «ماه کامل» و تقویم مبنا:** کد فعلی از `addJalaliMonths` استفاده می‌کند (منطق تقویم جلالی پروژه) و تاریخ‌ها در DB به‌صورت میلادی/UTC ذخیره می‌شوند. باید تأیید شود که «9 ماه کامل» و مانند آن بر مبنای ماه‌های جلالی است (هم‌راستا با `date.utils.ts`) و رفتار روزهای پایان ماه (مثلاً 31/30 و اسفند کبیسه) چگونه است. تست موجود `test/date-service.manual-test.ts` فقط چند نمونه را پوشش می‌دهد.
4. **مبنای زمانی مسیرهای غیرآزمونی:** قانون به «تاریخ آزمون» اشاره دارد؛ برای ارتقاهای بدون آزمون (کمربندهای رنگی و پایه) مشخص نیست تاریخ مبنا `beltDate` ورودی است یا تاریخ واقعی ثبت، و آیا انتظار باید نسبت به `beltDate` هدف سنجیده شود یا نسبت به امروز. رفتار فعلی `beltDate` را از ورودی می‌گیرد ولی آن را با موعد انتظار اعتبارسنجی نمی‌کند (نقص ۵-۸). نیازمند تصمیم محصول.
5. **امکان ثبت/برنامه‌ریزی آزمون آینده:** فعلاً `eventDate > today` در `assignBelt` رد می‌شود (خط 579) و گیت `nextBeltDate > today` نیز زودتر رد می‌کند. اینکه هدف سیستم «ثبت نتیجه آزمون پس از برگزاری» است یا «ثبت‌نام/برنامه‌ریزی آزمون آینده» باید روشن شود. اگر فقط ثبت پس از برگزاری مطلوب است، UI و API باید صریحاً همین را نشان دهند و سن/انتظار همچنان باید در `eventDate` محاسبه شود، نه `today`.
6. **وضعیت واقعی دیتابیس موجود:** این ممیزی فقط فایل seed/کد را خواند و به DB متصل نشد. بنابراین موارد زیر نیازمند بررسی در محیط واقعی (فقط‌خواندنی) است:
   - آیا کمربندها با `durationMonth` فعلی working tree (12 برای POOM_1/DAN_1) در DB هستند یا 9؟
   - آیا ویرایش‌های دستی مدیر روی `Belt`/`nextBeltId`/`BeltExam` وجود دارد که seed بعدی آن را از بین می‌برد؟
   - آیا `BeltExam.belts` در DB فعلی خالی است یا مدیر آن را پر کرده؟
   - آیا دانش‌آموزی با `currentBelt` بدون کمربند، `birthDate` تهی، `nextBeltDate` تهی، یا تاریخچه تکراری/ناهم‌خوان وجود دارد؟
   - توزیع `currentBelt.beltDate` و `nextBeltDate` چگونه است و چه تعداد رکورد با محاسبه جدید تغییر می‌کند؟
   - وجود `DAN_10` در DB (اگر مدیر ساخته باشد) و سطح آن.
7. **وضعیت `nextBeltDate` ذخیره‌شده در رکوردهای موجود:** حتی اگر seed/DB اصلاح شود، رکوردهای ساخته‌شده قبلی `nextBeltDate` قدیمی دارند. باید تأیید شود آیا migration داده اجازه بازمحاسبه `nextBeltDate` را می‌دهد یا باید محاسبه در زمان خواندن (بر اساس قاعده مسیر) انجام شود و `nextBeltDate` صرفاً نمایشی/قدیمی بماند. این تصمیم به الزام «تاریخچه موجود بازسازی نشود» و «`beltDate` معتبر و همگام با فدراسیون است» وابسته است.
8. **نحوه برخورد با `BeltHistory` و ورود داده:** `createBulk` و federation sync می‌توانند `currentBelt`/`beltDate` را تغییر دهند و تاریخچه اضافه کنند. باید تأیید شود:
   - آیا bulk import مجاز است کمربند فعلی دانش‌آموز موجود را تغییر دهد؟
   - آیا همگام‌سازی فدراسیون مرجع نهایی است و باید `beltDate` را از `issueDate` بنویسد؟
   - سیاست جلوگیری از رکورد تکراری در `BeltHistory` پس از حذف قید یکتا چیست؟ (فعلاً هر ارتقا/تغییر یک رکورد جدید می‌سازد.)
9. **پشتیبانی از مسیرهای شاخه‌ای در محصول:** آیا مدیر باید بتواند قواعد انتقال را در پنل مدیریت تعریف/ویرایش کند (با اعتبارسنجی جلوگیری از چرخه و شاخه‌های معتبر)، یا قواعد ثابت و فقط از طریق migration/seed تأییدشده اعمال می‌شوند؟ این بر طراحی جدول قواعد، API مدیریت و تست‌ها اثر دارد.
10. **رفتار PWA برای مسیرهای چندگزینه‌ای:** وقتی یک دانش‌آموز هم‌زمان واجد شرایط دو مقصد است (مثلاً مرزهای سنی یا مسیرهای آینده)، UI باید انتخاب مقصد را چگونه نشان دهد؟ فعلاً PWA یک «کمربند بعدی» تکی از قاعده سخت‌کدشده می‌سازد. پیشنهاد این است که سرور فهرست انتقال‌های مجاز و آزمون‌های واجد شرایط را برگرداند و UI انتخاب کند.
11. **`DAN_10` و نمایش آن:** آیا `DAN_10` باید در داده پایه به‌عنوان کمربند قابل تخصیص دستی وجود داشته باشد (با قاعده خودکار ندارد) یا کلاً از چرخه خودکار خارج و فقط با فرایند کمیته ثبت شود؟ فعلاً نه seed آن را دارد و نه PWA/Backend هم‌راستا هستند.
12. **محدودیت‌های صفحه‌بندی و کش:** `take=100` برای کمربندها/آزمون‌ها در PWA (`student-api.ts:82-84`, `exam-api.ts:8-12`) در آینده اگر تعداد آزمون‌ها/کمربندها بیشتر شود ممکن است داده را قطع کند. همچنین SWR key ثابت `["belt-exam","list"]` بدون پارامتر و `useBeltExams` همه آزمون‌ها را می‌گیرد. این ریسک فعلی نیست ولی در طراحی جدید باید لحاظ شود.
13. **تست‌پذیری تاریخ:** کد Backend از `new UTCDate()` مستقیم در `assignBelt` استفاده می‌کند و تست‌های خودکار کمربند وجود ندارد. پیشنهاد تزریق منبع زمان/پارامتر `now` برای تست‌پذیری مرز روز و منطقه زمانی است (پیشنهاد، نه نقص فعلی).
14. **پیام‌های خطا و ترجمه:** `student.service.ts` از پیام‌های `StudentMessages` استفاده می‌کند؛ در بررسی این ممیزی محتوای کامل متن پیام‌ها بررسی نشد، اما در پیاده‌سازی جدید باید پیام‌های خطای مرتبط با مسیر/سن/آزمون/کمیته فنی اضافه یا به‌روزرسانی شوند.

---

## ۷) معماری اصلاح‌شده پیشنهادی (پیشنهاد، نه تغییر انجام‌شده)

هدف: یک منبع حقیقت سرورمحور که قواعد انتقال را به‌صورت مسیرمحور (مبدأ → مقصد) نگه دارد، سن را در تاریخ آزمون و انتظار را از `StudentCurrentBelt.beltDate` تا تاریخ مؤثر بسنجد، PWA را از تکرار منطق بی‌نیاز کند، و داده‌های موجود را بدون بازسازی تاریخچه حفظ کند.

### ۷-۱) مدل داده پیشنهادی

1. **جدول قواعد انتقال (پیشنهاد نام: `BeltTransition` / `BeltPromotionRule`)**:
   - `id`
   - `fromBeltId` (FK به `Belt`) و `toBeltId` (FK به `Belt`)، با قید یکتای `@@unique([fromBeltId, toBeltId])`.
   - `durationMonths Int` (مدت انتظار کامل از `fromBelt` تا ارتقا؛ می‌تواند به‌عنوان منبع اصلی باشد یا در صورت تمایل از `fromBelt.durationMonth` توارث کند، اما برای پشتیبانی از مدت متفاوت بین شاخه‌ها بهتر است صریح باشد).
   - `minAge Int?` و `maxAgeExclusive Int?` (یا مدل بازه با معنای صریح inclusive/exclusive؛ پیشنهاد استفاده از `minAge` inclusive و `maxAgeExclusive` exclusive برای رفع ابهام `Poom 4`).
   - `requiresExam Boolean @default(false)` (یا برای سازگاری با منطق فعلی: مقصدهای از سطح RED به بالا؛ بهتر است صریح باشد).
   - `requiresManualApproval Boolean @default(false)`/`approvalKind` (برای `Dan 9 → Dan 10` یا موارد کمیته فنی).
   - `isActive Boolean @default(true)`، `note String?`، timestamps.
   - این جدول می‌تواند `Dan8→Dan9` را تا زمان تأیید فدراسیون **نداشته باشد** یا `isActive=false` باشد؛ برای `Dan9→Dan10` رکورد با `requiresManualApproval=true` یا اصلاً رکورد خودکار نداشته باشد و فرایند جداگانه طراحی شود. هیچ مقدار حدسی وارد نمی‌شود.
   - مدل فعلی `Belt.nextBeltId` می‌تواند موقتاً برای سازگاری حفظ شود ولی نباید منبع اعتبارسنجی باشد؛ در فاز بعدی می‌توان آن را deprecate کرد. `Belt.minAge/maxAge/durationMonth` نیز می‌توانند برای سازگاری API/نمایش باقی بمانند اما اعتبارسنجی باید از جدول انتقال بخواند (یا این ستون‌ها حذف/به‌روزرسانی شوند؛ تصمیم migration در بخش ۸).
2. **حفظ مدل‌های موجود**:
   - `StudentCurrentBelt.beltDate` همان تاریخ معتبر و همگام با فدراسیون می‌ماند؛ فیلد تاریخ ثبت‌نام جداگانه لازم نیست (طبق تصمیم جدید).
   - `StudentCurrentBelt.beltId` کمربند فعلی؛ `BeltHistory` تاریخچه append-only. پیشنهاد می‌شود برای تاریخچه سیاست جلوگیری از رکورد تکراری/شناسه رویداد اضافه شود (مثلاً `source`/`note`/`unique` قابل بحث)، اما بدون دستکاری رکوردهای موجود.
   - `BeltExam.belts` همان رابطه چندبه‌چند است؛ برای `Dan9→Dan10` ممکن است نوع آزمون/تصمیم کمیته فنی جدا از `BeltExam` معمول باشد (نیازمند تصمیم محصول).
   - `StudentCurrentBelt.nextBeltDate` می‌تواند برای سازگاری با API/UI فعلی حفظ شود، اما بهتر است به‌عنوان فیلد مشتق/نمایشی تلقی شود یا در سرویس بر اساس قاعده جاری محاسبه گردد؛ در غیر این صورت با تغییر قواعد کهنه می‌شود.

### ۷-۲) موتور اعتبارسنجی سمت سرور (پیشنهاد)

یک سرویس مشترک (مثلاً `BeltPromotionService` یا `StudentBeltEligibilityService`) در Backend:

- **ورودی**: دانش‌آموز (با `birthDate` و `currentBelt` شامل `beltDate`)، هدف/آزمون (در صورت وجود)، و تاریخ مؤثر.
- **محاسبه انتظار**:
  - برای مسیر آزمونی: `eligibleFrom = addJalaliMonths(current.beltDate, rule.durationMonths)` و شرط `exam.eventDate >= eligibleFrom`. این دقیقاً «انتظار تکمیل‌شده تا تاریخ آزمون» را اعمال می‌کند. «کامل» بودن ماه با همان `addJalaliMonths` پروژه محاسبه می‌شود (پس از تأیید معنای ماه کامل).
  - برای مسیر غیرآزمونی: تاریخ مؤثر (پیشنهاد: `effectiveDate` صریح در DTO با معنای مشخص) باید از `eligibleFrom` نه کمتر باشد؛ اگر `beltDate` ورودی می‌ماند باید همین شرط را داشته باشد و نباید قبل از `current.beltDate` باشد. تأیید سیاست در فاز ۰.
- **محاسبه سن**: `age = calculateAgeAt(birthDate, exam.eventDate)` برای مسیر آزمونی؛ برای مسیر غیرآزمونی بر اساس تاریخ مؤثر مصوب. محاسبه باید در سرور و با تقویم/قاعده واحد انجام شود؛ اگر `birthDate` موجود نباشد، **رد صریح** (نه دور زدن سن).
- **یافتن مسیر**: فقط رکورد `BeltTransition` با `fromBeltId = current.beltId` و `toBeltId = targetBeltId` و `isActive`؛ در نبود رکورد، ارتقا ممنوع است (به‌جز فرایند صریح initial/manual که باید مجوز جدا داشته باشد). `level + 1` و `nextBeltId` دیگر مبنای تصمیم نیستند.
- **اعتبارسنجی آزمون**: علاوه بر مسیر/سن/انتظار، تطابق جنسیت، عضویت مقصد در `exam.belts`، و تاریخ آزمون طبق سیاست محصول (پس از برگزاری یا برنامه‌ریزی) بررسی شود. برای مسیرهای `requiresManualApproval` (مانند `Dan9→Dan10`)، بدون تأیید کمیته فنی مجاز نباشد.
- **خروجی `assignBelt`**: دریافت `targetBeltId` و `beltExamId`/`effectiveDate`؛ محاسبه rule؛ ثبت `StudentCurrentBelt` با `beltDate = eventDate` (آزمونی) یا تاریخ مؤثر تأییدشده و `nextBeltDate` مشتق‌شده؛ ایجاد `BeltHistory` با `achievedAt = beltDate` (append-only). ثبت دوباره یا تاریخ معکوس باید طبق سیاست جلوگیری شود.
- **endpoint واکسلی/خواندنی**: `GET /student/:id/belt-eligibility` (یا غنی‌سازی پاسخ جزئیات دانش‌آموز) که فهرست انتقال‌های مجاز بعدی، تاریخ واجد شرایط شدن، شرط سنی/مسیر، و آزمون‌های واجد شرایط هر مقصد را برمی‌گرداند. فیلتر `GET /student?beltExamId=` نیز باید از همین موتور استفاده کند: بررسی مسیر، انتظار تا `eventDate`، سن در `eventDate`، جنسیت و عضویت آزمون؛ نه `nextBeltId` خطی.

### ۷-۳) اصلاحات داده و seed (پیشنهاد)

- **Seed غیرمخرب**: به‌صورت پیش‌فرض فقط رکوردهای پایه غایب را بسازد؛ برای به‌روزرسانی باید صریحاً flag تأیید (مثلاً `--force` یا migration) داشته باشد و هرگز ویرایش مدیر روی `Belt`/`BeltTransition`/`BeltExam` را بازنویسی نکند. اتصال خطی `nextBeltId` حذف یا به‌عنوان legacy غیرفعال شود. `DAN_10` فقط اگر سیاست محصول تأیید کند وارد داده پایه شود (با `requiresManualApproval`).
- **قواعد تأییدشده در داده مرجع**: جدول انتقال با مسیرهای قطعی بخش ۴ پر شود؛ برای `Dan8→Dan9` تا دریافت نمودار فدراسیون رکوردی با مقدار حدسی ساخته نشود؛ `Dan9→Dan10` نیازمند مسیر دستی/کمیته فنی باشد.
- **آزمون‌های seed**: `beltIds` موجود در `belt-exams-data.ts` یا باید در seed اتصال داده شود (اگر داده نمونه واقعی است) یا داده مرده حذف/به‌روزرسانی شود؛ در هر حال اتصال آزمون‌های موجود نباید ناخواسته پاک شود.
- **اصلاح داده‌های نادرست فعلی در migration/seed**: `DAN_1` حداقل 16، `DAN_3` حداقل 18 و حذف سقف 18، `POOM_4` سقف exclusive 18، `DAN_5` تفکیک مسیر 22/25 با جدول انتقال؛ `POOM_1`/`DAN_1` مدت 12 فقط پس از تأیید و با کنترل وضعیت working tree/HEAD. هیچ‌کدام در این ممیزی تغییر داده نشد.

### ۷-۴) اصلاح PWA (پیشنهاد)

- حذف/جایگزینی منطق تکراری `nextStudentBelt` و `ageFromIso` برای تصمیم‌گیری با داده سرور: PWA فهرست انتقال‌های مجاز و آزمون‌های واجد شرایط را از endpoint سرور می‌گیرد و فقط آن را نمایش می‌دهد.
- فرم تخصیص بر اساس `beltId` مقصد از سرور و آزمون‌های مجاز همان مقصد کار کند؛ تاریخ‌ها و برچسب «آماده/غیرآماده» با سرور هم‌راستا شوند. اگر UI نیاز به محاسبه شمارش روز برای نمایش دارد، از تاریخ‌های سرور (`beltDate`, `eligibleFrom`, `eventDate`) استفاده کند نه `new Date()` برای تصمیم‌های واجد شرایطی.
- `FederationExamRow` باید فیلترهای جنسیت/سن/مسیر/اعتبار را از سرور بگیرد یا فقط داده سرور را نمایش دهد؛ نمایش آزمون‌های آینده بدون بررسی انتظار/سن باید اصلاح شود.
- وضعیت `Dan9→Dan10` و `Dan8→Dan9` نامشخص/کمیته فنی در UI به‌صورت «نیازمند بررسی/تأیید» نمایش داده شود، نه ارتقای خودکار.
- در صورت حفظ helperهای UI برای نگاشت نام/رنگ/برچسب، آن‌ها فقط لایه نمایش باشند و قاعده ارتقا نداشته باشند.

---

## ۸) نیاز به migration یا عدم نیاز

**نتیجه: برای پیاده‌سازی کامل و مطمئن قوانین جدید، migration اسکیما لازم است؛ اما migration مخرب/بازسازی داده لازم نیست.**

### ۸-۱) چرا migration اسکیما لازم است

- مدل فعلی فقط `Belt.nextBeltId` (یک جانشین) و `minAge`/`maxAge`/`durationMonth` روی خود `Belt` دارد. قانون `Poom 4 → Dan 5` با حداقل 22 در برابر `Dan 4 → Dan 5` با حداقل 25 با یک مقدار `DAN_5.minAge` قابل بیان نیست؛ همچنین شاخه‌های `Red → Poom1/Dan1`، `Poom1 → Poom2/Dan2`، `Poom2 → Poom3/Dan3`، `Poom3 → Poom4/Dan4` در رابطه تک‌جانشینی و `level + 1` به‌درستی قابل اعمال نیستند. افزودن جدول `BeltTransition` (یا معادل آن با کلید `(fromBeltId, toBeltId)` و فیلدهای مدت/بازه سن/نیاز به آزمون/تأیید کمیته) نیازمند تغییر `schema.prisma` و یک migration SQL است.
- اگر بخواهیم بدون تغییر اسکیما فقط با کد فعلی کار کنیم، حداکثر می‌توان برخی مقادیر seed و چند شرط `if` را وصله کرد، ولی (الف) حداقل سن 22 در برابر 25 برای Dan5 غیرقابل تفکیک صحیح است، (ب) `nextBeltId` خطی و فیلتر `beltExamId` اصلاح ریشه‌ای نمی‌شود، (ج) قواعد مسیرمحور در داده قابل مدیریت نخواهند بود. بنابراین migration ساختاری توصیه قوی/لازم است.
- گزینه جایگزین بدون جدول جدید (ذخیره JSON قواعد در کد/config) از نظر معماری ضعیف است و همچنان تغییر config/کد قابل توجه دارد؛ همچنین مدیریت توسط مدیر و تست‌پذیری را سخت می‌کند. پیشنهاد جدول دیتابیس است.

### ۸-۲) داده‌های موجود و عدم نیاز به migration مخرب

- `StudentCurrentBelt.beltDate` همان فیلد معتبر و همگام با فدراسیون است و طبق تصمیم جدید نیازی به فیلد جداگانه تاریخ ثبت‌نام فدراسیون نیست. مهاجرت می‌تواند این ستون و `BeltHistory` را دست‌نخورده حفظ کند.
- برای رکوردهای موجود، `beltId` و `beltDate` کافی است؛ تاریخچه `BeltHistory` نیز باید حفظ و append-only بماند. هیچ نیازی به پاک کردن/بازسازی تاریخچه نیست.
- `nextBeltDate` موجود یک فیلد مشتق/ذخیره‌شده است. در migration:
  - می‌توان آن را به‌عنوان legacy حفظ کرد و در خواندن/محاسبه جدید نادیده گرفت یا با محاسبه قاعده جدید بازتولید کرد.
  - اگر بازتولید انجام می‌شود، باید ابتدا گزارش تأثیر روی رکوردها تهیه و سیاست آن (فقط برای آینده یا همه) با محصول تأیید شود؛ چون الزام «تاریخچه موجود بازنویسی/بازسازی نشود» وجود دارد. safest: حفظ `beltDate` و تاریخچه، محاسبه انتظار/اهلیت در زمان خواندن بر اساس قاعده، و به‌روزرسانی `nextBeltDate` فقط برای رکوردهای جدید یا با تأیید صریح.
- مایگریشن موردنیاز صرفاً additive است: ساخت جدول/rules، احتمالاً افزودن ستون‌های کمکی/فیلدهای کنترلی، و مقداردهی اولیه از قواعد **تأییدشده**. نباید `DAN_8 → DAN_9` یا `DAN_9 → DAN_10` را با حدس پر کند. `DAN_10` نیز بسته به تصمیم محصول ممکن است در داده پایه ساخته شود اما قاعده خودکار نداشته باشد.
- هیچ migration یا seedای در این ممیزی اجرا نشد و دیتابیس دست‌نخورده است.

### ۸-۳) جمع‌بندی migration

| موضوع | نیاز | توضیح |
|---|---|---|
| جدول قواعد انتقال مسیرمحور | **بله** | تغییر schema + migration additive؛ مبنای اعتبارسنجی Backend و خروجی PWA |
| `BeltHistory` موجود | خیر (حفظ) | بدون حذف/بازسازی؛ فقط سیاست append-only و جلوگیری از تکرار/حسابرسی |
| `StudentCurrentBelt.beltDate` | خیر (حفظ) | تاریخ معتبر موجود؛ نیازی به فیلد تاریخ ثبت‌نام جداگانه نیست |
| `StudentCurrentBelt.nextBeltDate` | احتمالاً بله/تصمیم سیاست | فیلد مشتق قدیمی؛ حفظ legacy یا بازمحاسبه با تأیید؛ نباید مبنای اصلی تصمیم باشد |
| اصلاح داده `DAN_1`/`DAN_3`/`POOM_4`/`DAN_5`/seed | بله در قالب داده/migration تأییدشده | نه در این ممیزی؛ پس از تأیید قواعد |
| قواعد `Dan8→Dan9`/`Dan9→Dan10` | نیازمند تأیید | تا دریافت سند رسمی/فرایند کمیته، بدون مقدار خودکار |

---

## ۹) برنامه فازبندی‌شده پیاده‌سازی (پیشنهاد)

### فاز ۰ — تثبیت قواعد و داده مبنا (بلوکه‌کننده)

- دریافت نمودار رسمی فدراسیون برای `Dan 8 → Dan 9` و تعیین دقیق فرایند `Dan 9 → Dan 10` (کمیته فنی، مدارک، نقش تأییدکننده، نحوه ثبت).
- تأیید مرزهای سنی (inclusive/exclusive، معنی «بیش از 15»، «تا زیر 18»)، معنای ماه کامل/تقویم جلالی، و مبنای تاریخ مؤثر برای مسیرهای غیرآزمونی و سیاست آزمون آینده.
- بازرسی فقط‌خواندنی دیتابیس موجود برای پاسخ به موارد بخش ۶-۶ (مقادیر کمربندها، `nextBeltId`، `exam.belts`، رکوردهای ناقص/تکراری، تأثیر بازمحاسبه `nextBeltDate`).
- تعیین سیاست: آیا مدیر قواعد انتقال را ویرایش می‌کند یا فقط از طریق داده مرجع تأییدشده اعمال می‌شود.

### فاز ۱ — مدل داده و migration

- افزودن مدل `BeltTransition` و فیلدهای لازم به `schema.prisma`.
- نوشتن migration additive و اسکریپت/داده اولیه قواعد **فقط برای مسیرهای قطعی** بر اساس جدول بخش ۴؛ بدون حدس برای Dan8→9/Dan9→10.
- حفظ کامل `StudentCurrentBelt`/`BeltHistory` موجود؛ تهیه گزارش خشک (dry-run) از تغییرات احتمالی `nextBeltDate` و تصمیم درباره نحوه برخورد با داده قدیمی.
- تنظیم مدل/seed به‌صورت غیرمخرب و مستندسازی رفتار `DAN_10`/`Belt.nextBeltId`.

### فاز ۲ — موتور اعتبارسنجی Backend

- پیاده‌سازی سرویس مشترک eligibility با ورودی دانش‌آموز/آزمون/تاریخ مؤثر و خروجی انتقال‌های مجاز + تاریخ واجد شرایط + آزمون‌های واجد شرایط.
- بازنویسی `assignBelt` برای استفاده از جدول انتقال، محاسبه سن در `eventDate`، محاسبه انتظار از `beltDate` تا `eventDate`/تاریخ مؤثر، رد صریح `birthDate` خالی، و اعتبارسنجی صریح مسیر و آزمون.
- اصلاح `GET /student?beltExamId=` برای استفاده از همین موتور (به‌جای `nextBeltId` خطی) و شامل سن/مسیر/نوع رتبه.
- افزودن endpoint/فیلد خروجی eligibility برای جزئیات دانش‌آموز؛ سیاست append-only و جلوگیری از تکرار تاریخچه؛ محافظت در برابر overwrite در bulk/federation مطابق تصمیم فاز ۰.
- مدیریت `Dan 9 → Dan 10` از طریق مسیر صریح تأیید کمیته/دستی (بدون ارتقای خودکار level+1).

### فاز ۳ — اصلاح داده/seed و ابزار مدیریت

- اصلاح مقادیر تأییدشده `DAN_1`، `DAN_3`، `POOM_4`، جدول انتقال `DAN_5` و مدت‌های `POOM_1`/`DAN_1` (پس از تأیید).
- غیرمخرب کردن seed (عدم overwrite ویرایش‌های مدیر)، اتصال صحیح `beltIds` آزمون‌های seed یا حذف داده مرده، و حذف زنجیره‌سازی خطی `nextBeltId` از مسیر seed.
- در صورت نیاز، ابزار/API مدیریت برای قواعد انتقال با اعتبارسنجی چرخه/شاخه/داده‌ها.

### فاز ۴ — هم‌راستایی PWA

- حذف تصمیم‌گیری‌های تکراری `nextStudentBelt`/`ageFromIso` از UI؛ مصرف خروجی سرور برای کمربند بعدی، آزمون‌های مجاز، تاریخ‌ها و وضعیت آمادگی.
- اصلاح `student-belt-form`، `student-belt-panel`، `FederationExamRow` و `isBeltAssignmentOpen` برای عدم استفاده از تاریخ امروز مرورگر در تصمیم‌های اهلیت.
- نمایش صحیح مسیرهای شاخه‌ای و وضعیت «نیازمند تأیید/کمیته فنی»؛ هم‌راستایی برچسب‌ها/پیام‌های خطا با Backend.

### فاز ۵ — اعتبارسنجی، مهاجرت داده و انتشار

- اجرای migration و seed در محیط آزمایشی با dry-run؛ مقایسه قبل/بعد؛ تأیید حفظ رکوردهای تاریخی.
- اجرای مجموعه تست‌های regression (بخش ۱۰) و تست دستی سناریوهای مرزی.
- انتشار مرحله‌ای Backend سپس PWA؛ پایش خطاهای ارتقا/آزمون؛ امکان rollback بدون از دست رفتن داده.

---

## ۱۰) تست‌های regression موردنیاز

### ۱۰-۱) Backend: قواعد انتقال و سن/انتظار

پیشنهاد: تست‌های خودکار (unit برای موتور قواعد + integration برای `assignBelt`/لیست) با کنترل زمان/تاریخ مرجع (تزریق `now` یا تاریخ مؤثر صریح) تا وابستگی به روز واقعی اجرا حذف شود. حداقل موارد زیر لازم است:

1. **پوشش کامل جدول انتقال‌های تأییدشده (بخش ۴)**:
   - برای هر مسیر مجاز، تعیین موفقیت در سن/مدت دقیق مرزی.
   - `Blue → Red`: در 6 ماه کامل و سن 7 مجاز؛ 5 ماه و 29 روز/یک روز قبل از موعد رد؛ سن 6 رد.
   - `Red → Poom1`: 9 ماه کامل، سن 8 و 15 مجاز؛ سن 7 و 16 رد؛ بررسی مساوی 9 ماه کامل.
   - `Red → Dan1`: سن 16 مجاز؛ **سن 15 رد** (تست رگرسیون برای `minAge: 15` فعلی).
   - `Poom1 → Poom2`: 12 ماه، سن 9–15؛ `Poom1 → Dan2`: 12 ماه، سن 16+؛ `Dan1 → Dan2`: 12 ماه، سن 16+ (و رد Dan1→Poom2).
   - `Poom2 → Poom3`: 24 ماه، سن 11–15؛ `Poom2 → Dan3`: 24 ماه، سن 18+؛ `Dan2 → Dan3`: 24 ماه، سن 18+ (تست سن 17 رد و سن بالای 18 مجاز؛ رگرسیون برای نبود `minAge` و `maxAge: 18` فعلی).
   - `Poom3 → Poom4`: 36 ماه، سن 14–17 مجاز و **سن 18 رد** (رگرسیون برای `maxAge: 18` inclusive)؛ `Poom3 → Dan4`: 36 ماه، سن 21+؛ `Dan3 → Dan4`: 36 ماه، سن 21+؛ و **رد `Dan3 → Poom4`** (رگرسیون برای cross-branch ناشی از level+1).
   - `Poom4 → Dan5`: 48 ماه، **سن 22 مجاز** و 21 رد؛ `Dan4 → Dan5`: 48 ماه، **سن 25 مجاز** و 24 رد (رگرسیون برای `DAN_5.minAge = 25` فعلی و عدم تفکیک مسیر).
   - `Dan5 → Dan6`: 60 ماه، سن 30+؛ `Dan6 → Dan7`: 72 ماه، سن 36+؛ `Dan7 → Dan8`: 96 ماه، سن 44+.
   - `Dan8 → Dan9` تا زمانی که قاعده رسمی تأیید نشده: تست باید نشان دهد که مقدار حدسی خودکار اعمال نمی‌شود (یا طبق تصمیم فاز ۰ تست شود).
   - `Dan9 → Dan10`: بدون تأیید کمیته/مسیر دستی ممنوع؛ با تأیید، فقط از مسیر مجاز؛ رگرسیون برای پیشنهاد/ارتقای خودکار PWA.
2. **مبنای سن در تاریخ آزمون (نه امروز)**: سناریویی که تولد بین `eventDate` و `today` قرار دارد؛ شخص در `eventDate` زیر حداقل/بالای حداکثر است ولی امروز واجد شرایط می‌شود → باید رد شود؛ حالت معکوس (در eventDate واجد، امروز خارج) باید بر اساس eventDate قضاوت شود. تست برای هر سه حالت با `today` متفاوت از `eventDate`.
3. **انتظار تا تاریخ آزمون**:
   - `eventDate == addJalaliMonths(current.beltDate, duration)` مجاز؛ یک روز کمتر رد.
   - `eventDate` در گذشته مجاز و `beltDate` نهایی برابر `eventDate`؛ `beltDate` آینده ممنوع طبق سیاست.
   - مرزهای تقویم جلالی: پایان سال/اسفند کبیسه/ماه‌های 31 روزه؛ استفاده از `addJalaliMonths` (گسترش `test/date-service.manual-test.ts` به تست خودکار).
   - انتظار/سن بر اساس `StudentCurrentBelt.beltDate` و نه تاریخ عضویت باشگاه یا ثبت‌نام حساب؛ تست با داده متفاوت برای این تاریخ‌ها.
4. **مسیر غیرآزمونی**: `beltDate` قبل از `current.nextBeltDate` یا قبل از `current.beltDate` باید رد شود (رگرسیون برای نقص ۵-۸)؛ تاریخ مؤثر معتبر پذیرفته شود؛ مبنای سن برای آن طبق تصمیم فاز ۰.
5. **`birthDate` خالی/نامعتبر**: باید صریحاً خطا دهد یا طبق سیاست امن رد شود، نه اینکه فیلتر سن را دور بزند (رگرسیون ۵-۱۰).
6. **اعتبارسنجی مقصد/آزمون**:
   - `targetBeltId` غیرمجاز/مسیر ناموجود رد؛ حتی اگر level+1 و سن امروز تطابق داشته باشند.
   - آزمون بدون `beltExamId` در مسیرهای نیازمند آزمون رد؛ آزمون در مسیرهای غیرآزمونی رد.
   - عدم تطابق جنسیت، عدم عضویت کمربند مقصد در `exam.belts`، نبود آزمون برای `RED`/بالاتر رد.
   - مورد `current` بدون کمربند: تست رفتار اولیه/مجوز طبق تصمیم محصول (نه دور زدن قواعد).
7. **فیلتر `GET /student?beltExamId=`**:
   - دانش‌آموز `RED` با سن 16 در آزمون `DAN_1` باید دیده شود؛ با سن 15 نباید (`Poom1` مسیر جداست).
   - دانش‌آموز `POOM_1` با سن 16 در آزمون `DAN_2` دیده شود، نه آزمون `DAN_1`.
   - دانش‌آموز `POOM_4` با سن 22 در آزمون `DAN_5` دیده شود؛ با سن 21 نه.
   - آزمون‌ها/دانش‌آموزان با جنسیت نامطابق حذف؛ `nextBeltDate` قدیمی/`nextBeltId` خطی نباید نتیجه را خراب کند.
   - عدم حضور دانش‌آموز در آزمون به‌خاطر `nextBeltDate` قدیمی یا شاخه اشتباه.
8. **تاریخچه و idempotency**:
   - `assignBelt` موفق یک رکورد `BeltHistory` با `achievedAt = beltDate` می‌سازد؛ رکوردهای قبلی دست‌نخورده می‌مانند؛ رفتار ثبت تکراری طبق سیاست.
   - `createBulk` با داده بدون تغییر کمربند نباید `beltDate`/`currentBelt` را بازنویسی کند (پس از اصلاح) و با تغییر کمربند طبق سیاست تاریخچه append شود.
   - federation sync رفتار تعریف‌شده را دارد و تاریخچه قبلی را حذف نمی‌کند.
9. **Seed غیرمخرب**:
   - اجرای مجدد seed نباید `durationMonth`/`minAge`/`maxAge`/`nextBeltId` ویرایش‌شده توسط مدیر را بازنویسی کند.
   - آزمون‌های seedشده باید طبق تصمیم، `belts` متصل داشته باشند یا در صورت نبود اتصال، رفتار مورد انتظار تست شود؛ اتصال دستی مدیر پس از re-seed حفظ شود.
   - `DAN_10` نباید به‌صورت خودکار/حدسی ساخته یا به زنجیره متصل شود مگر طبق تصمیم فاز ۰.
10. **مدیریت کمربند/قواعد**: جلوگیری از چرخه، مسیر تکراری، `minAge > maxAgeExclusive`، `durationMonths` نامعتبر و تغییر قواعد در حال استفاده بدون سیاست مشخص.

### ۱۰-۲) PWA: تست‌های UI/یکپارچه (Playwright با mocked API)

با توجه به ساختار موجود `tests/sheets/` و fixtureهای mocked API (`fixtures.ts` دارای `currentBelt: null` است):

1. نمایش کمربند بعدی برای هر مسیر مهم: `Poom 4 → Dan 5` (نه Dan4)، `Poom 1 → Dan 2`، `Poom 2 → Dan 3`، `Poom 3 → Dan 4`، `Red → Poom1/Dan1` بر اساس سن **در تاریخ آزمون**، و `Dan9 → Dan10` به‌صورت نیازمند تأیید کمیته (نه خودکار).
2. عدم استفاده از `ageFromIso` امروز: mock دانش‌آموزی که سنش بین `eventDate` و امروز تغییر کرده؛ UI باید وضعیت سرور/تاریخ آزمون را نشان دهد و نه کمربند بعدی امروزمحور.
3. فرم تخصیص: فقط آزمون‌های برگشتی از سرور/واجد شرایط نمایش داده شوند؛ آزمون‌های نامطابق با سن/مسیر/جنسیت پنهان یا غیرفعال؛ ارسال صحیح `beltId` + `beltExamId`/`beltDate`.
4. گیت باز شدن فرم (`isBeltAssignmentOpen`) با تاریخ سرور و بدون وابستگی به ساعت محلی مرورگر/مرز روز.
5. `FederationExamRow`: عدم نمایش آزمون نامعتبر (جنسیت/سن/مسیر/انتظار)؛ نمایش صحیح آزمون آینده طبق سیاست محصول.
6. حالت‌های خطا/خالی/بارگذاری و پیام خطای Backend برای رد سن/مسیر/آزمون.
7. Regression کل مجموعه `tests/sheets/` موجود (fee, add-students, session, quick-sheet) پس از تغییرات، برای اطمینان از عدم شکست ناخواسته.

### ۱۰-۳) تست‌های داده/مهاجرت

- تست migration روی کپی دیتابیس با داده نمونه شامل دانش‌آموز در هر مسیر، تاریخ‌های مرزی، تاریخچه چندرکوردی، `nextBeltDate` قدیمی، آزمون‌های بدون/با `belts`؛ بررسی حفظ کامل رکوردهای موجود و صحت داده مرجع جدید.
- تست dry-run/گزارش تأثیر برای تصمیم بازمحاسبه `nextBeltDate`.

---

## ۱۱) پاسخ صریح به پرسش‌های اصلی

| پرسش | پاسخ | شواهد |
|---|---|---|
| آیا برای کمربند بعدی از `level + 1` استفاده می‌شود؟ | **بله در Backend و به‌صورت غیرمستقیم در seed/filter؛ PWA از زنجیره سخت‌کدشده خودش استفاده می‌کند.** `assignBelt` مستقیماً `where: { level: current.belt.level + 1 }` دارد و `nextBeltId` را در اعتبارسنجی ارتقا به کار نمی‌برد. `nextBeltId` فقط در فیلتر `beltExamId` و پاسخ‌های API (و seed خطی) استفاده می‌شود. | `student.service.ts:544`، `368-381`؛ `seed.ts:28-40`؛ `student-belts.ts:143-160` |
| آیا مسیرهای شاخه‌ای پشتیبانی می‌شوند؟ | **نه به‌صورت کامل.** مدل `Belt` فقط یک `nextBeltId` دارد و `assignBelt` با سطح+سن امروز کاندیدهای هم‌سطح را می‌پذیرد؛ مسیرهای واقعی مانند `Poom1 → Dan2`، `Poom2 → Dan3`، `Poom3 → Dan4` و تفاوت `Poom4 → Dan5` با `Dan4 → Dan5` در مدل/Backend قابل بیان نیستند. PWA برخی شاخه‌ها را اصلاً ارائه نمی‌دهد (`Poom4 → Dan4` اشتباه). | `schema.prisma:519-547`؛ `student.service.ts:544-557`؛ `student-belts.ts:143-160` |
| آیا قواعد سنی برای هر مسیر اعمال می‌شوند؟ | **نه.** فقط `minAge`/`maxAge` خود کمربند مقصد روی `age` امروز اعمال می‌شود؛ قاعده مبدأ→مقصد وجود ندارد؛ `DAN_5` نمی‌تواند 22 برای Poom4 و 25 برای Dan4 را تفکیک کند؛ `DAN_1`/`DAN_3`/`POOM_4` داده نادرست دارند؛ نبود `birthDate` فیلتر را دور می‌زند؛ PWA در بیشتر مسیرها سن را بررسی نمی‌کند. | `student.service.ts:548-557`؛ `belts-data.ts:50-149`؛ `student-belts.ts:143-172` |
| آیا انتظار زمانی تا تاریخ آزمون سنجیده می‌شود؟ | **در مسیر آزمونی، بله به‌صورت شرط `eventDate >= current.nextBeltDate`، اما با نقص‌ها:** `nextBeltDate` از `durationMonth` ذخیره‌شده می‌آید (ممکن است با قاعده روز ناهم‌خوان باشد)، گیت `nextBeltDate > today` قبل از آن اعمال می‌شود، و برای مسیر غیرآزمونی `beltDate` ورودی با `nextBeltDate` اعتبارسنجی نمی‌شود. سن همچنان با `today` است. | `student.service.ts:539-542, 577-592`؛ `belt.service.ts:156-158` |
| آیا ممکن است به‌خاطر سن محاسبه‌شده با «امروز» ارتقای اشتباه رخ دهد؟ | **بله.** تاریخ تولد و `eventDate` متفاوت از `today` می‌تواند مرز سنی را جابه‌جا کند؛ سن در Backend با `UTCDate` امروز (`537,548`) و در PWA با `new Date()` مرورگر (`162-172`) محاسبه می‌شود. مثال: آزمون در 15 سالگی و ثبت ارتقا در 16 سالگی → پذیرش Dan1 در Backend در حالی که در تاریخ آزمون باید Poom1 باشد. | `student.service.ts:537,548`؛ `student-belts.ts:162-172` |
| آیا `assignBelt` کمربند مقصد مشخص را دریافت/اعتبارسنجی می‌کند؟ | **دریافت می‌کند ولی اعتبارسنجی کامل مسیر انجام نمی‌دهد.** `AssignBeltDto.beltId` اجباری است و `assignBelt` آن را می‌خواند؛ ولی فقط سطح+سن امروز (و عضویت آزمون در مسیر آزمونی) را چک می‌کند، نه وجود قاعده صریح `from → to`. در نبود کمربند فعلی، بلوک سطح/سن اجرا نمی‌شود. | `assign-belt.dto.ts:8-25`؛ `student.service.ts:534-558, 562-592` |
| آیا Backend و PWA با هم اختلاف دارند؟ | **بله، در چند نقطه:** `Poom4 → Dan4` در PWA در برابر `level 9 → level 10` (`Dan5`) در Backend و قانون `Poom4 → Dan5`؛ نبود شاخه‌های `Poom1→Dan2`/`Poom2→Dan3`/`Poom3→Dan4` در PWA؛ تفاوت مرز `Red` (PWA حداقل 8 و مبنای سن را ندارد)؛ PWA حداقل سن Poom/Dan را چک نمی‌کند؛ فیلتر آزمون PWA محلی و بدون سن است در برابر فیلتر سروری با `nextBeltId` خطی؛ PWA `Dan9→Dan10` را خودکار پیشنهاد می‌دهد ولی Backend/seed Dan10 ندارد؛ مبنای تاریخ PWA مرورگر در برابر UTC سرور. | `student-belts.ts:143-172`؛ `student-belt-form.tsx:104-144`؛ `student-belt-panel.tsx:37-55,132-170`؛ `student.service.ts:544-557,368-381`؛ `belts-data.ts:186-210` |
| آیا seed داده‌های مدیر را overwrite می‌کند؟ | **بله برای کمربندها:** `upsert` با `update: belt` تمام فیلدهای کمربندهای seed را بازنویسی و سپس `nextBeltId` همه را خطی می‌کند. برای آزمون‌ها: فیلدهای اسکالر آزمون‌های seed بازنویسی می‌شوند ولی `belts` دست‌نخورده می‌ماند؛ `beltIds` فایل داده اصلاً اعمال نمی‌شود. کمربندهای خارج از فایل seed (مثل DAN_10 دستی) حذف نمی‌شوند ولی در زنجیره seed قرار نمی‌گیرند. | `seed.ts:16-40,42-69`؛ `belt-exams-data.ts:10-54` |
| آیا رکوردهای دانش‌آموزان موجود با ساختار پیشنهادی سازگارند؟ | **بله از نظر داده مرجع (`beltId`, `beltDate`, `birthDate`, تاریخچه) و نیازی به فیلد تاریخ ثبت‌نام فدراسیون جداگانه نیست.** اما `nextBeltDate` ذخیره‌شده ممکن است قدیمی/مبتنی بر `durationMonth` قبلی باشد؛ تاریخچه ممکن است چندرکوردی باشد و مسیرهای ورودی bulk/federation می‌توانند کمربند فعلی/تاریخ را تغییر دهند. مهاجرت باید additive و بدون حذف/بازسازی تاریخچه باشد و ابتدا داده واقعی بررسی شود. | `schema.prisma:229-273,482-499,726-743`؛ `student.service.ts:77-83,144-146,203-212,596-620`؛ `federation.service.ts:491-505` |
| آیا نیاز به migration است؟ | **بله برای جدول قواعد انتقال/فیلدهای مسیرمحور (additive)؛ نه برای بازسازی مخرب داده‌های موجود.** بدون آن، قواعد شاخه‌ای و تفکیک سنی Dan5 به‌درستی قابل پیاده‌سازی نیست. هیچ migration/seedای در این ممیزی اجرا نشد. | بخش‌های ۷ و ۸ |

---

## پیوست: محدودیت‌های ممیزی

- این گزارش فقط بر اساس کد، اسکیما و seed موجود در دو مخزن است؛ دیتابیس واقعی Query نشد و مقادیر واقعی جدول‌ها/رکوردهای دانش‌آموزان تأیید نشده است.
- سند رسمی فدراسیون برای `Dan 8 → Dan 9` ارائه نشده و جزئیات فرایند `Dan 9 → Dan 10` (کمیته فنی) نیز در ورودی نبود؛ این موارد به‌عنوان **نیازمند تأیید** علامت خوردند و هیچ مقدار حدسی پیشنهاد نشد.
- پیشنهادهای بخش‌های ۷ تا ۱۰ صرفاً طراحی پیشنهادی هستند و هیچ‌کدام در این ممیزی پیاده‌سازی نشده‌اند.
- تغییرات uncommitted موجود در PWA (پنج فایل) و Backend (`prisma/seed/belts-data.ts`) دست‌نخورده باقی ماندند؛ تنها فایل ایجادشده همین گزارش است.

