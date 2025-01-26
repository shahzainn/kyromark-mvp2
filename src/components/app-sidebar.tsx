import * as React from "react"
import { GalleryVerticalEnd } from "lucide-react"
import Image from "next/image"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

// Navigation data for KyroMark
const data = {
  navMain: [
    {
      title: "My Hub",
      url: "/hub",
      items: [
      ],
    },
    {
      title: "Study Materials",
      url: "/materials",
      items: [
        {
          title: "My Subjects",
          url: "/materials/library",
        },
        {
          title: "Past Papers",
          url: "/materials/flashcards",
          isActive: true,
        },
        {
          title: "Practice Tests",
          url: "/materials/tests",
        },
        {
          title: "Chat with Tutor",
          url: "/materials/groups",
        },
      ],
    },
    {
      title: "Progress Tracking",
      url: "/progress",
      items: [
        {
          title: "Performance",
          url: "/progress/performance",
        },
        {
          title: "Study History",
          url: "/progress/history",
        },
      ],
    },
    {
      title: "Settings",
      url: "/settings",
      items: [
        {
          title: "Profile",
          url: "/settings/profile",
        },
        {
          title: "Preferences",
          url: "/settings/preferences",
        },
        {
          title: "Contact Support",
          url: "/support/contact",
        },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar variant="floating" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="#" className="flex justify-center">
                <Image
                  src="/logo.svg"
                  alt="KyroMark Logo"
                  width={120}
                  height={30}
                  priority
                />
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu className="gap-2">
            {data.navMain.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild>
                  <a href={item.url} className="font-medium">
                    {item.title}
                  </a>
                </SidebarMenuButton>
                {item.items?.length ? (
                  <SidebarMenuSub className="ml-0 border-l-0 px-1.5">
                    {item.items.map((item) => (
                      <SidebarMenuSubItem key={item.title}>
                        <SidebarMenuSubButton asChild isActive={item.isActive}>
                          <a href={item.url}>{item.title}</a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                ) : null}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
