import Link from "next/link";
import type { SiteContact } from "../site-settings/defaults";

export function ContactBreadcrumb({ title }: { title: string }) {
  return (
    <section className="breadcrumb bg_img portrait-breadcrumb" data-background="/assets/img/logo/logo.svg">
      <div className="container">
        <div className="breadcrumb__content">
          <ul className="breadcrumb__list clearfix list-unstyled">
            <li className="breadcrumb-item">
              <a href="/index.html">خانه</a>
            </li>
            <li className="breadcrumb-item">{title}</li>
          </ul>
          <h2 className="breadcrumb__title">{title}</h2>
        </div>
      </div>
    </section>
  );
}

export function ContactInfoCards({ contact }: { contact: SiteContact }) {
  return (
    <div className="row mt-none-30">
      <div className="col-lg-4 col-md-6 mt-30">
        <div className="xb-contact-items xb-border">
          <div className="xb-item--inner">
            <div className="xb-item--holder">
              <img src="/assets/img/icon/location-icon.svg" alt="" width={32} height={32} />
              <p className="xb-item--title mt-20">آدرس</p>
              <p className="xb-item--location">{contact.address}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-4 col-md-6 mt-30">
        <div className="xb-contact-items xb-border">
          <div className="xb-item--inner">
            <div className="xb-item--holder">
              <img src="/assets/img/icon/call-icon.svg" alt="" width={32} height={32} />
              <p className="xb-item--title mt-20">تلفن</p>
              <span className="xb-item--contact_info">
                <bdi dir="ltr">{contact.phoneDisplay}</bdi>
              </span>
              <a className="thm-btn form-btn mt-45" href={contact.phoneLink}>
                تماس تلفنی
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-4 col-md-6 mt-30">
        <div className="xb-contact-items xb-border">
          <div className="xb-item--inner">
            <div className="xb-item--holder">
              <img src="/assets/img/icon/email-icon.svg" alt="" width={32} height={32} />
              <p className="xb-item--title mt-20">ایمیل</p>
              <a className="xb-item--contact_info" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactLoginPrompt() {
  return (
    <div className="mt-50">
      <p className="mb-30">برای ارسال درخواست پشتیبانی از طریق تیکت، وارد حساب کاربری شوید.</p>
      <Link className="thm-btn agency-btn form-btn" href="/login?next=%2Fpanel%2Faccount%2Ftickets">
        <span className="text">ورود به پنل</span>
      </Link>
    </div>
  );
}