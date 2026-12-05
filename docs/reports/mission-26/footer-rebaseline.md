# Footer rebaseline (تماس واقعی)

تغییر مجاز: فقط ناحیهٔ تماس در `components/site-footer.js` (ایمیل سربرگ فوتر، آدرس، تلفن و لینک `tel:`).

| مسیر | قبل (sha / bytes) | بعد (sha / bytes) |
| --- | --- | --- |
| `/` | A7AA3F74… / 242751 | 92B1CD3D… / 242746 |
| `/about.html` | 6CB1F546… / 101351 | C84082D3… / 101346 |
| `/blog.html` | CFDE86A8… / 110902 | 6727B090… / 110897 |
| `/blog-details.html` | 936A9554… / 111572 | EF37F5A8… / 111567 |
| `/project.html` | F06F27A7… / 94826 | 53270A81… / 94821 |
| `/service.html` | 7F8E6D89… / 87403 | EFBE5DCE… / 87398 |
| `/service-details.html` | 9EA2379E… / 92780 | B061B6DD… / 92775 |
| `/team.html` | 549972AE… / 80522 | 42FE9875… / 80517 |

## Diff متنی (نمونه `/team.html` — فقط تماس)

```diff
- href="mailto:aivora@domain.com">…aivora@domain.com
+ href="mailto:info@Portraitads.ir">…info@Portraitads.ir
- <span class="contact-method">4517 Washington, USA</span>
+ <span class="contact-method">ایران قزوین</span>
- href="callto:+(1)12304528597"
+ href="tel:+989120835424"
- +(1)1230 452 8597
+ (98) 912 083 5424
```

مسیرهای بدون فوتر مشترک (`/ai-marketing.html`, `/index04b9.html`, `/privacy-policy.html`, `/terms-conditions.html`, `/a.params.html`, `/e.html`) در `hash-baseline.json` دست‌نخورده مانده‌اند.