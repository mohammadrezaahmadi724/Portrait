import Link from "next/link";
import type { CmsSiteSection } from "../load-page";
import type { PublicCareerJob } from "../load-career-jobs";
import {
  PORTRAIT_ICON_LOCATION,
  PORTRAIT_ICON_M03,
  PORTRAIT_LOGO,
} from "../public-assets";
import { cmsRecordList, cmsSectionData, cmsString, cmsStringList } from "../section-data";

function NoDataBlock() {
  return <p className="mb-0">داده‌ای نیست</p>;
}

export function CareerGallerySection({ sections }: { sections: CmsSiteSection[] }) {
  const data = cmsSectionData(sections, "career");
  const ctaLabel = cmsString(data.ctaLabel, "همین امروز شروع کنید");
  const images = cmsStringList(data.images ?? data.gallery);
  const items = images.length > 0 ? images : ["1", "2", "3", "4", "5"];
  return (
    <section className="career">
      <div className="container">
        <div className="career-gallary ul_li_between">
          {items.map((key) => (
            <div key={key} className="xb-image-item img-hove-effect">
              <div className="xb-img">
                <img src={PORTRAIT_LOGO} alt="" />
              </div>
            </div>
          ))}
        </div>
        <div className="xb-career-btn text-center">
          <Link className="thm-btn agency-btn" href="/contact.html">
            <span className="text">{ctaLabel}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function CareerHiringProcessSection({ sections }: { sections: CmsSiteSection[] }) {
  const data = cmsSectionData(sections, "hiring-process");
  const title = cmsString(data.title, "فرآیند استخدام");
  const subtitle = cmsString(data.subtitle, "مراحل همکاری با Portrait");
  const steps = cmsRecordList(data.steps ?? data.items);
  return (
    <section className="hiring-process pt-140 pb-150">
      <div className="container">
        <div className="row mt-none-50 align-items-center">
          <div className="col-lg-6 mt-50">
            <div className="sec-title sec-title-center mb-35">
              <span className="sub-title mb-20">{subtitle}</span>
              <h2 className="title title-line_height">{title}</h2>
            </div>
            {steps.length > 0 ? (
              <div className="xb-faq career-faq">
                <ul className="accordion_box clearfix list-unstyled">
                  {steps.map((step, i) => (
                    <li key={i} className={`accordion block${i === 0 ? " active-block" : ""}`}>
                      <div className={`acc-btn${i === 0 ? " active" : ""}`}>
                        <span className="number">{String(i + 1).padStart(2, "0")}</span>{" "}
                        {cmsString(step.title)}
                        <span className="arrow">
                          <span />
                        </span>
                      </div>
                      <div className={`acc_body${i === 0 ? " current" : ""}`}>
                        <div className="content">
                          <p>{cmsString(step.body ?? step.description)}</p>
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
          <div className="col-lg-6 mt-50">
            <div className="process-img">
              <img src={PORTRAIT_LOGO} alt="" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CareerJobSection({
  sections,
  jobs,
}: {
  sections: CmsSiteSection[];
  jobs: PublicCareerJob[];
}) {
  const data = cmsSectionData(sections, "job_section");
  const title = cmsString(data.title, "به تیم ما بپیوندید");
  const subtitle = cmsString(data.subtitle, "موقعیت‌های باز");
  return (
    <section className="job_section pt-90 pb-150 bg_img" data-background={PORTRAIT_LOGO}>
      <div className="container">
        <div className="sec-title sec-title-center fea-sec-title text-center mb-40">
          <span className="sub-title">{subtitle}</span>
          <h2 className="title">
            {title}{" "}
            <span>
              <img src={PORTRAIT_ICON_M03} alt="" width={32} height={32} />
            </span>
          </h2>
        </div>
        <div className="career-nav-wrapper grid">
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <div key={job.slug} className="xb-career-item grid-item xb-border">
                <div className="xb-item--content">
                  <h2 className="xb-item--title">
                    <Link href={`/career-details.html?slug=${encodeURIComponent(job.slug)}`}>
                      {job.title}
                    </Link>
                  </h2>
                  <ul className="xb-item--holder ul_li list-unstyled">
                    <li>
                      <img src={PORTRAIT_ICON_LOCATION} alt="" width={20} height={20} />{" "}
                      {job.location || "داده‌ای نیست"}
                    </li>
                    <li>
                      <img src={PORTRAIT_ICON_M03} alt="" width={20} height={20} />{" "}
                      {job.employmentType || "داده‌ای نیست"}
                    </li>
                  </ul>
                </div>
                <div className="team-btn">
                  <Link
                    className="thm-btn agency-btn"
                    href={`/career-details.html?slug=${encodeURIComponent(job.slug)}`}
                  >
                    <span className="text">مشاهده موقعیت</span>
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <NoDataBlock />
          )}
        </div>
      </div>
    </section>
  );
}