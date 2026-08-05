"use client"

import { useState } from "react"
import { EditorNavbar } from "@/components/editor/editor-navbar"
import { ProjectSidebar } from "@/components/editor/project-sidebar"

export default function EditorPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  const closeSidebar = () => {
    setIsSidebarOpen(false)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <EditorNavbar isSidebarOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      <ProjectSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
      
      {/* Main content area */}
      <main className="pt-14 h-screen transition-all duration-300">
        <div className="flex items-center justify-center h-full text-muted-foreground">
          Editor Canvas
        </div>
      </main>
    </div>
  )
}
