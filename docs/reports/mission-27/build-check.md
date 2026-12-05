# build-check — STOPPED

**دلیل:** اجرای `npm ci` + `npx next build` در کپی موقت `%TEMP%\portrait-build-check-27` در این نشست انجام نشد (زمان و حجم). طبق استثنای ۴ باید بیرون از پوشهٔ اصلی و بدون لمس PID `next dev` اجرا شود.

**نیازمند تصمیم:** env حداقلی برای build (مثلاً `DATABASE_URL` غیرخالی) و آیا build به DB واقعی وصل می‌شود یا خیر.