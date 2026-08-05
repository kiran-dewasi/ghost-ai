import { Button } from "@/components/ui/button"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { UserButton } from "@clerk/nextjs"

interface EditorNavbarProps {
  isSidebarOpen: boolean
  toggleSidebar: () => void
}

export function EditorNavbar({ isSidebarOpen, toggleSidebar }: EditorNavbarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-background dark border-b border-border z-40 flex items-center justify-between px-4">
      {/* Left section */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="icon" onClick={toggleSidebar}>
          {isSidebarOpen ? (
            <PanelLeftClose className="h-5 w-5" />
          ) : (
            <PanelLeftOpen className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Center section */}
      <div className="flex-1 flex justify-center">
        {/* Empty for now */}
      </div>

      {/* Right section */}
      <div className="flex items-center space-x-4">
        <UserButton />
      </div>
    </header>
  )
}
