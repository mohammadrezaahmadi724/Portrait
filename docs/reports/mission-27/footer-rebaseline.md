# rebaseline تلفن (bdi) — استثنای ۲

تغییر فقط در دو خط نمایش/لینک تلفن فوتر (`applyContactPatchToFooterHtml`).

| مسیر | قبل sha | بعد sha |
| --- | --- | --- |
| `/` | 92B1CD3D… | AB97ED8E… |
| `/about.html` | C84082D3… | 903AD586… |
| `/blog.html` | 6727B090… | 4C80EFD5… |
| `/blog-details.html` | EF37F5A8… | 61F7B6C2… |
| `/project.html` | 53270A81… | B17AF5F1… |
| `/service.html` | EFBE5DCE… | E40F227D… |
| `/service-details.html` | B061B6DD… | 897668A3… |
| `/team.html` | 42FE9875… | 4F66197C… |

```diff
- <a class="contact-method" href="tel:+989120835424">(98) 912 083 5424</a>
+ <a class="contact-method" href="tel:+989120835424"><bdi dir="ltr">(98) 912 083 5424</bdi></a>
```