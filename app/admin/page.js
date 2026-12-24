import AdminInbox from "@/components/AdminInbox";

export const metadata = {
  title: "Backend Inbox — InfiCore Technologies",
  description: "View contact form enquiries saved in the InfiCore Technologies backend.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminInbox />;
}
