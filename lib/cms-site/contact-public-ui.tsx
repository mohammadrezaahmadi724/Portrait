import Link from "next/link";
import type { SiteContact } from "../site-settings/defaults";

export function ContactInfoCards({ contact }: { contact: SiteContact }) {
  return (
    <div className="row g-4 mb-60">
      <div className="col-lg-4 col-md-6">
        <div className="contact-info-card">
          <img src="/assets/img/icon/email-icon.svg" alt="ایمیل" />
          <h4>ایمیل</h4>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </div>
      </div>
      <div className="col-lg-4 col-md-6">
        <div className="contact-info-card">
          <img src="/assets/img/icon/location-icon.svg" alt="آدرس" />
          <h4>آدرس</h4>
          <span>{contact.address}</span>
        </div>
      </div>
      <div className="col-lg-4 col-md-6">
        <div className="contact-info-card">
          <img src="/assets/img/icon/call-icon.svg" alt="تلفن" />
          <h4>تلفن</h4>
          <a href={contact.phoneLink}>{contact.phoneDisplay}</a>
        </div>
      </div>
    </div>
  );
}

export function ContactLoginPrompt() {
  return (
    <p>
      برای ارسال درخواست از طریق تیکت،{" "}
      <Link className="thm-btn agency-btn" href="/login?next=%2Fpanel%2Faccount%2Ftickets">
        وارد شوید
      </Link>
      .
    </p>
  );
}