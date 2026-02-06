import { FloatingNavbar } from "@/components/FloatingNavbar"

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <FloatingNavbar />
      <main className="pt-24">{children}</main>
    </>
  )
}
