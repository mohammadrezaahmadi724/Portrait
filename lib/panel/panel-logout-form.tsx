export function PanelLogoutForm({ className }: { className?: string }) {
  return (
    <form action="/panel/api/auth/logout" method="post" className={className}>
      <button type="submit" className="panel-btn panel-btn-outline">
        خروج از حساب
      </button>
    </form>
  );
}