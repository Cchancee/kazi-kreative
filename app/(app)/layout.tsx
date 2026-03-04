import { FloatingNavbar } from "@/components/FloatingNavbar"

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      {/* <FloatingNavbar /> */}
      <main className="">{children}</main>
    </>
  )
}
