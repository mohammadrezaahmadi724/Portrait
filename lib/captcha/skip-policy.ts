/** Pure gate: captcha not required when module off or form flag off (form-gate early return). */
export function shouldSkipCaptcha(moduleEnabled: boolean, formRequired: boolean): boolean {
  return !moduleEnabled || !formRequired;
}