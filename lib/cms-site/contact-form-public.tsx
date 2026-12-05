"use client";

import { useEffect, useRef, useState } from "react";
import { submitContactFormAction } from "../contact-form/submit";

type Props = {
  captchaEnabled: boolean;
};

export function ContactFormPublic({ captchaEnabled }: Props) {
  const widgetHost = useRef<HTMLDivElement>(null);
  const [formStartedAt, setFormStartedAt] = useState(0);

  useEffect(() => {
    setFormStartedAt(Date.now());
  }, []);

  useEffect(() => {
    if (!captchaEnabled) return;
    void import("altcha");
  }, [captchaEnabled]);

  return (
    <div className="xb-contact-form xb-main-contact xb-border mt-50">
      <div className="form-heading text-center mb-30">
        <h3 className="title">پیام خود را بفرستید</h3>
        <p className="sub-title clr-white">با ما در تماس باشید</p>
      </div>
      <form action={submitContactFormAction} className="xb-contact-input-form main-contact-input-form">
        <input type="hidden" name="_formStartedAt" value={formStartedAt || ""} />
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          style={{ position: "absolute", left: "-9999px", opacity: 0 }}
          aria-hidden
        />
        <div className="row mt-none-20">
          <div className="col-lg-6 col-md-6 mt-20">
            <MotionField label="نام *" name="name" required />
          </div>
          <div className="col-lg-6 col-md-6 mt-20">
            <MotionField label="ایمیل" name="email" type="email" />
          </div>
          <div className="col-lg-6 col-md-6 mt-20">
            <MotionField label="موبایل (اختیاری)" name="mobile" />
          </div>
          <div className="col-lg-6 col-md-6 mt-20">
            <MotionField label="موضوع *" name="subject" required />
          </div>
          <div className="col-lg-12 col-md-12 mt-20">
            <label className="panel-muted" htmlFor="contact-body">
              پیام *
            </label>
            <textarea id="contact-body" className="panel-textarea" name="body" rows={5} required />
          </div>
        </div>
        {captchaEnabled && (
          <div ref={widgetHost} style={{ marginTop: "1rem" }}>
            {/* @ts-expect-error altcha web component */}
            <altcha-widget challenge="/api/altcha/challenge" />
          </div>
        )}
        <div className="form-submit-btn mt-35">
          <button type="submit" className="thm-btn form-btn">
            ارسال پیام
          </button>
        </div>
      </form>
    </div>
  );
}

function MotionField(props: {
  label: string;
  name: string;
  required?: boolean;
  type?: string;
}) {
  const id = `contact-${props.name}`;
  return (
    <div className="xb-input-field">
      <input id={id} name={props.name} type={props.type ?? "text"} required={props.required} />
      <label htmlFor={id}>{props.label}</label>
    </div>
  );
}