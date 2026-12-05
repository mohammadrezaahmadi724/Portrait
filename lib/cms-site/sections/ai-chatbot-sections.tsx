import Link from "next/link";
import type { CmsSiteSection } from "../load-page";
import {
  formatPublicPlanPrice,
  type PublicShopPlan,
} from "../load-shop-plans-public";
import {
  PORTRAIT_ICON_FEATURE,
  PORTRAIT_ICON_M01,
  PORTRAIT_LOGO,
} from "../public-assets";
import {
  cmsRecordList,
  cmsSectionData,
  cmsString,
  cmsStringList,
} from "../section-data";

type SectionProps = {
  sections: CmsSiteSection[];
  plans: PublicShopPlan[];
};

function NoDataBlock() {
  return <p className="mb-0">داده‌ای نیست</p>;
}

export function AiChatbotHeroSection({ sections }: { sections: CmsSiteSection[] }) {
  const data = cmsSectionData(sections, "hero");
  const title = cmsString(data.title, "با چت‌بات هوش مصنوعی زمان خود را ذخیره کنید");
  const subtitle = cmsString(
    data.subtitle ?? data.intro,
    "پاسخ‌های تکراری را خودکار کنید و هنگام نیاز به پشتیبانی انسانی، سریع‌تر پاسخ دهید."
  );
  const ctaLabel = cmsString(data.ctaLabel, "ساخت چت‌بات رایگان");
  return (
    <section
      className="hero hero-style hero-style--two pos-rel bg_img"
      data-background={PORTRAIT_LOGO}
    >
      <div className="container">
        <div className="row">
          <div className="col-lg-6">
            <div className="hero-content hero-content--two">
              <h2 className="title">{title}</h2>
              <p className="sub-title">{subtitle}</p>
              <div className="hero-btn">
                <Link className="thm-btn chatbot-btn" href="/contact.html">
                  {ctaLabel}
                </Link>
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="hero-img-container">
              <img src={PORTRAIT_LOGO} alt="" width={420} height={420} />
            </div>
          </div>
        </div>
      </div>
      <div className="hero-linear" />
    </section>
  );
}

export function AiChatbotVideoSection({ sections }: { sections: CmsSiteSection[] }) {
  const data = cmsSectionData(sections, "video");
  const title = cmsString(data.title, "پیش‌نمایش محصول");
  const caption = cmsString(data.caption, "نمای کلی داشبورد، مستندات و گزارش‌ها");
  const tabs = cmsRecordList(data.tabs);
  return (
    <section className="video z-1 pt-25 pb-70 pos-rel">
      <div className="container">
        <div className="sec-title sec-title-center text-center mb-40">
          <span className="sub-title">
            <img src={PORTRAIT_ICON_M01} alt="" width={24} height={24} /> {title}
          </span>
          <p className="mt-20">{caption}</p>
        </div>
        <div className="xb-video-frame pos-rel">
          <div className="xb-img">
            <img src={PORTRAIT_LOGO} alt="" />
          </div>
          {tabs.length > 0 ? (
            <ul className="xb-video-nav nav nav-pills mb-3 list-unstyled ul_li">
              {tabs.map((tab, i) => (
                <li key={i} className="nav-item xb-video-nav-item">
                  <span className="nav-link">
                    <img src={PORTRAIT_ICON_FEATURE} alt="" width={20} height={20} />{" "}
                    {cmsString(tab.label, `تب ${i + 1}`)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <NoDataBlock />
          )}
        </div>
      </div>
    </section>
  );
}

export function AiChatbotBrandSection({ sections }: { sections: CmsSiteSection[] }) {
  const data = cmsSectionData(sections, "brand");
  const title = cmsString(data.title, "مورد اعتماد تیم‌های پیشرو");
  const brands = cmsStringList(data.brands ?? data.logos);
  return (
    <section className="brand">
      <div className="container">
        <div className="sec-title sec-title--two custom-sec-title text-center mb-30">
          <span className="sub-title">
            <img src={PORTRAIT_ICON_M01} alt="" width={24} height={24} /> {title}
          </span>
        </div>
        <div className="brand-marquee ac-brand-marquee marquee-left">
          {brands.length > 0 ? (
            <ul className="list-unstyled ul_li">
              {brands.map((name) => (
                <li key={name} className="mx-30">
                  <img src={PORTRAIT_LOGO} alt={name} width={120} height={40} />
                  <span className="ms-2">{name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <NoDataBlock />
          )}
        </div>
      </div>
    </section>
  );
}

export function AiChatbotTestimonialSection({ sections }: { sections: CmsSiteSection[] }) {
  const data = cmsSectionData(sections, "testimonial");
  const title = cmsString(data.title, "نظر مشتریان راضی");
  const items = cmsRecordList(data.items ?? data.testimonials);
  return (
    <section className="testimonial pt-145 bg_img" data-background={PORTRAIT_LOGO}>
      <div className="container">
        <div className="sec-title sec-title--two tes-sec-title text-center mb-50">
          <span className="sub-title mb-20">
            <img src={PORTRAIT_ICON_M01} alt="" width={24} height={24} /> نظرات
          </span>
          <h2 className="title">{title}</h2>
        </div>
        <div className="testimonial-wrapper">
          {items.length > 0 ? (
            <div className="row mt-none-30">
              {items.map((item, i) => (
                <div key={i} className="col-lg-4 col-md-6 mt-30">
                  <div className="ac-testimonial-item ul_li xb-border">
                    <div className="xb-item--avatar">
                      <img src={PORTRAIT_LOGO} alt="" />
                    </div>
                    <div className="xb-item--holder">
                      <p className="xb-item--content">{cmsString(item.quote ?? item.content)}</p>
                      <TestimonialAuthor item={item} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <NoDataBlock />
          )}
        </div>
      </div>
    </section>
  );
}

function TestimonialAuthor({ item }: { item: Record<string, unknown> }) {
  const name = cmsString(item.name, "مشتری");
  const role = cmsString(item.role ?? item.designation);
  return (
    <div className="xb-item--author">
      <h5 className="xb-item--name">{name}</h5>
      {role ? <p className="xb-item--desig">{role}</p> : null}
    </div>
  );
}

export function AiChatbotPricingSection({ sections, plans }: SectionProps) {
  const data = cmsSectionData(sections, "pricing");
  const title = cmsString(data.title, "پلن‌های قیمت‌گذاری");
  const subtitle = cmsString(data.subtitle, "ساده و منعطف");
  return (
    <section id="pricing" className="pricing pt-145 pb-150 bg_img" data-background={PORTRAIT_LOGO}>
      <div className="container">
        <div className="sec-title sec-title--two pricing-sec-title text-center mb-30">
          <span className="sub-title">
            <img src={PORTRAIT_ICON_M01} alt="" width={24} height={24} /> {subtitle}
          </span>
          <h2 className="title">{title}</h2>
        </div>
        <div className="row mt-none-30">
          {plans.length > 0 ? (
            plans.map((plan) => (
              <div key={plan.id} className="col-lg-4 col-md-6 mt-30">
                <div className="pricing-item xb-border bg_img" data-background={PORTRAIT_LOGO}>
                  <div className="xb-icon">
                    <img src={PORTRAIT_ICON_FEATURE} alt="" />
                  </div>
                  <h2 className="xb-dollar">{formatPublicPlanPrice(plan)}</h2>
                  <h3 className="h5 mt-20">{plan.name}</h3>
                  {plan.durationDays ? (
                    <p className="mb-20">مدت: {plan.durationDays} روز</p>
                  ) : null}
                  <div className="pricing-btn mb-25">
                    <Link className="thm-btn chatbot-btn" href="/contact.html">
                      <span className="text">شروع</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-12 mt-30">
              <NoDataBlock />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function AiChatbotFaqSection({ sections }: { sections: CmsSiteSection[] }) {
  const data = cmsSectionData(sections, "faq");
  const title = cmsString(data.title, "پرسش‌های متداول");
  const items = cmsRecordList(data.items ?? data.faqs);
  return (
    <section id="faq" className="faq pos-rel pt-145 pb-150 bg_img" data-background={PORTRAIT_LOGO}>
      <div className="container">
        <div className="sec-title sec-title--two pricing-sec-title text-center mb-50">
          <span className="sub-title mb-25">
            <img src={PORTRAIT_ICON_M01} alt="" width={24} height={24} /> سوالات
          </span>
          <h2 className="title">{title}</h2>
        </div>
        {items.length > 0 ? (
          <div className="xb-faq">
            <ul className="accordion_box clearfix list-unstyled">
              {items.map((item, i) => (
                <li key={i} className={`accordion block${i === 0 ? " active-block" : ""}`}>
                  <div className={`acc-btn${i === 0 ? " active" : ""}`}>
                    <span className="number">{String(i + 1).padStart(2, "0")}</span>{" "}
                    {cmsString(item.question ?? item.title)}
                    <span className="arrow">
                      <span />
                    </span>
                  </div>
                  <div className={`acc_body${i === 0 ? " current" : ""}`}>
                    <div className="content">
                      <p>{cmsString(item.answer ?? item.body)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <NoDataBlock />
        )}
      </div>
      <span className="faq-linear-shape" />
    </section>
  );
}

export function AiChatbotCtaSection({ sections }: { sections: CmsSiteSection[] }) {
  const data = cmsSectionData(sections, "cta");
  const title = cmsString(data.title, "دیگر وقت خود را صرف پشتیبانی تکراری نکنید");
  const subtitle = cmsString(data.subtitle, "با چت‌بات هوش مصنوعی ساعت‌ها در هفته ذخیره کنید");
  const ctaLabel = cmsString(data.ctaLabel, "شروع رایگان");
  return (
    <section className="cta pb-150 bg_img" data-background={PORTRAIT_LOGO}>
      <div className="container">
        <div className="row">
          <div className="col-lg-6">
            <div className="sec-title sec-title--two process-title">
              <span className="sub-title d-block mb-25">
                <img src={PORTRAIT_ICON_M01} alt="" width={24} height={24} /> {subtitle}
              </span>
              <h2 className="title">{title}</h2>
            </div>
            <div className="cta-btn mt-40">
              <Link className="thm-btn chatbot-btn" href="/contact.html">
                {ctaLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}