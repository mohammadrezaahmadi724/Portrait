import Link from "next/link";
import type { PublicCareerJob } from "../load-career-jobs";
import { ContactLoginPrompt } from "../contact-public-ui";

function NoDataBlock() {
  return <p className="mb-0">داده‌ای نیست</p>;
}

export function CareerDetailsBody({ job }: { job: PublicCareerJob | null }) {
  if (!job) {
    return (
      <section className="career-details">
        <div className="container">
          <NoDataBlock />
          <p className="mt-30">
            <Link href="/career.html">بازگشت به فرصت‌های شغلی</Link>
          </p>
        </div>
      </section>
    );
  }

  const meta =
    job.meta.length > 0
      ? job.meta
      : [
          { label: "دپارتمان", value: job.department || "داده‌ای نیست" },
          { label: "محل", value: job.location || "داده‌ای نیست" },
          { label: "نوع همکاری", value: job.employmentType || "داده‌ای نیست" },
        ];

  return (
    <section className="career-details">
      <div className="container">
        <div className="cp-details-wrap">
          <div className="cp-manager_info">
            <h2 className="details-content-title mb-30">{job.title}</h2>
            <ul className="xb-details-content list-unstyled mb-35">
              {meta.map((row) => (
                <li key={row.label}>
                  <span>{row.label}:</span> {row.value || "داده‌ای نیست"}
                </li>
              ))}
            </ul>
            <p className="mb-30">{job.intro || "داده‌ای نیست"}</p>
          </div>
          {job.blocks.length > 0 ? (
            job.blocks.map((block) => (
              <div key={block.title} className="xb-details-item">
                <h3 className="details-title mt-70">{block.title}</h3>
                <ul className="content-list mt-25">
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <div className="xb-details-item">
              <h3 className="details-title mt-70">شرح موقعیت</h3>
              <NoDataBlock />
            </div>
          )}
        </div>
        <div className="xb-contact-form details-contact-form xb-border mt-100">
          <div className="form-heading mb-20">
            <h3 className="title">درخواست همکاری</h3>
            <p className="sub-title">برای ارسال رزومه و پیگیری درخواست، وارد حساب کاربری شوید.</p>
          </div>
          <ContactLoginPrompt />
        </div>
      </div>
    </section>
  );
}