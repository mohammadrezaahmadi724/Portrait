export function ticketMessageAuthorLabel(
  authorUserId: string | null | undefined,
  ticketUserId: string
): string {
  return authorUserId === ticketUserId ? "شما" : "پشتیبانی";
}