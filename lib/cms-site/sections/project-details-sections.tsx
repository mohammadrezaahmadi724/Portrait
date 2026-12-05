import Link from "next/link";
import type { PublicCmsProject } from "../load-cms-project";
import {
  PORTRAIT_ICON_PROJECT,
  PORTRAIT_ICON_SERVICE,
  PORTRAIT_LOGO,
} from "../public-assets";

function NoDataBlock() {
  return <p className="mb-0">داده‌ای نیست</p>;
}

export function ProjectDetailsBody({ project }: { project: PublicCmsProject | null }) {
  if (!project) {
    return (
      <section className="project-details pb-90">
        <div className="container">
          <NoDataBlock />
          <p className="mt-30">
            <Link href="/project.html">بازگشت به پروژه‌ها</Link>
          </p>
        </div>
      </section>
    );
  }

  const imageSrc = project.imageUrl?.startsWith("/")
    ? project.imageUrl
    : PORTRAIT_LOGO;

  return (
    <section className="project-details pb-90">
      <div className="container">
        <div className="single-item-image mb-75">
          <img src={imageSrc} alt="" />
        </div>
        <h2 className="details-content-title mb-15">{project.title}</h2>
        {project.summary ? <p>{project.summary}</p> : <NoDataBlock />}
        {project.bodyHtml ? (
          <div
            className="mt-30"
            dangerouslySetInnerHTML={{ __html: project.bodyHtml }}
          />
        ) : null}
        <ul className="project-meta ul_li_between mt-120">
          <li>
            <img src={PORTRAIT_ICON_SERVICE} alt="" width={24} height={24} />{" "}
            <span>خدمات:</span> {project.meta[0]?.value || "داده‌ای نیست"}
          </li>
          <li>
            <img src={PORTRAIT_ICON_PROJECT} alt="" width={24} height={24} />{" "}
            <span>پروژه:</span> {project.slug}
          </li>
        </ul>
        {project.requirementItems.length > 0 ? (
          <div className="services-outcome-wrap mt-115 mb-125">
            <h2 className="details-content-title mb-15">نیازمندی‌های پروژه</h2>
            <ul className="service-outcome-list project-requerment list-unstyled mt-35">
              {project.requirementItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {project.outcomeHtml ? (
          <div dangerouslySetInnerHTML={{ __html: project.outcomeHtml }} />
        ) : null}
      </div>
    </section>
  );
}