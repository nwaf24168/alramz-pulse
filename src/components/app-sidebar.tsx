import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, MessageSquare, PhoneCall, Star, UserPlus,
  Wrench, Ticket, FileBarChart, Bell, Settings, LogOut,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import { BrandLogo } from "@/components/brand-logo";
import { signOut } from "@/lib/auth";
import { useNavigate } from "@tanstack/react-router";

const groups = [
  {
    label: "الرئيسية",
    items: [
      { title: "لوحة القيادة", url: "/", icon: LayoutDashboard },
      { title: "المحادثة الذكية", url: "/ai-chat", icon: MessageSquare },
    ],
  },
  {
    label: "مراكز الاتصالات والـ NPS",
    items: [
      { title: "مركز الاتصالات", url: "/call-center", icon: PhoneCall },
      { title: "NPS — بعد عام", url: "/nps-after-year", icon: Star },
      { title: "NPS — عملاء جدد", url: "/nps-new", icon: UserPlus },
    ],
  },
  {
    label: "التقارير والصيانة",
    items: [
      { title: "طلبات الصيانة", url: "/maintenance", icon: Wrench },
      { title: "تذاكر Zendesk", url: "/zendesk", icon: Ticket },
      { title: "التقارير", url: "/reports", icon: FileBarChart },
    ],
  },
  {
    label: "الإدارة",
    items: [
      { title: "التنبيهات", url: "/audit-log", icon: Bell },
      { title: "الإعدادات", url: "/settings", icon: Settings },
    ],
  },
];

export function AppSidebar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate({ to: "/login" });
  }

  return (
    <Sidebar collapsible="icon" side="right">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        {!collapsed && <BrandLogo />}
      </SidebarHeader>
      <SidebarContent>
        {groups.map((g) => (
          <SidebarGroup key={g.label}>
            {!collapsed && <SidebarGroupLabel>{g.label}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {g.items.map((item) => {
                  const active = path === item.url;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild isActive={active}>
                        <Link to={item.url} className="flex items-center gap-2">
                          <item.icon className="h-4 w-4" />
                          {!collapsed && <span>{item.title}</span>}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
              {!collapsed && <span>تسجيل الخروج</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
