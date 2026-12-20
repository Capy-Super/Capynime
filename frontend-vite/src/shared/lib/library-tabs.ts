/** The pages of "Của tôi"; the tab bar and the header light up on any of them */
export const LIBRARY_TABS = [
  { to: "/history", label: "Đang xem" },
  { to: "/favorites", label: "Danh sách" },
  { to: "/reminders", label: "Nhắc tôi" },
  { to: "/stats", label: "Thống kê" },
] as const;

export const isLibraryPath = (pathname: string) =>
  LIBRARY_TABS.some((tab) => tab.to === pathname);
