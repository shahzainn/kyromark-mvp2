"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookOpen, Clock, BookCheck, Brain, LogOut } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

import { AppSidebar } from "@/components/app-sidebar"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
    DialogClose,
  } from "@/components/ui/dialog"

import { Separator } from "@/components/ui/separator"

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

interface TaskProps {
  title: string;
  description: string;
  dueDate: string;
}

const Task = ({ title, description, dueDate }: TaskProps) => {
  const router = useRouter();

  const handleStartTask = () => {
    router.push('/revise');
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="flex items-center justify-between rounded-lg border p-3 md:p-4 cursor-pointer hover:bg-slate-50">
          <div className="flex items-center gap-3 md:gap-4">
            <BookOpen className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
            <div>
              <p className="text-sm md:text-base font-medium">{title}</p>
              <p className="text-xs md:text-sm text-muted-foreground">{description}</p>
            </div>
          </div>
          <span className="text-xs md:text-sm text-muted-foreground">{dueDate}</span>
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Start {title}?</DialogTitle>
          <DialogDescription>
            Would you like to start working on this task now? This will begin your revision session.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-2">
          <DialogClose asChild>
            <Button variant="outline" className="flex-1 sm:flex-none">Cancel</Button>
          </DialogClose>
          <Button onClick={handleStartTask} className="flex-1 sm:flex-none">Start Now</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default function HubPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string>("");

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error || !session) {
        router.push('/login');
        return;
      }
      
      setUserEmail(session.user.email || "");
    };

    checkAuth();
  }, [router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <SidebarProvider
    style={
      {
        "--sidebar-width": "19rem",
      } as React.CSSProperties
    }
  >
    <AppSidebar className="hidden md:block" />
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-4">
        <div className="flex items-center gap-2">
          <SidebarTrigger className="md:-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4 hidden md:block" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="#">
                  {userEmail}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>My Hub</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2">
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Sign Out</DialogTitle>
              <DialogDescription>
                Are you sure you want to sign out of your account?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex gap-2">
            <DialogClose asChild>
                <Button variant="outline" className="flex-1 sm:flex-none">Cancel</Button>
            </DialogClose>
              <Button onClick={handleSignOut} className="flex-1 sm:flex-none">Sign Out</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>
      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        <div className="grid grid-cols-1 md:grid-cols-3 auto-rows-min gap-4">
          <Card className="flex flex-col p-4 md:p-6">
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-blue-100 p-2 md:p-3">
                <BookCheck className="h-5 w-5 md:h-6 md:w-6 text-blue-500" />
              </div>
              <div>
                <h3 className="text-xs md:text-sm font-medium text-muted-foreground">Subjects Studied</h3>
                <p className="text-xl md:text-2xl font-bold">4</p>
              </div>
            </div>
          </Card>
          <Card className="flex flex-col p-4 md:p-6">
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-green-100 p-2 md:p-3">
                <Clock className="h-5 w-5 md:h-6 md:w-6 text-green-500" />
              </div>
              <div>
                <h3 className="text-xs md:text-sm font-medium text-muted-foreground">Study Time</h3>
                <p className="text-xl md:text-2xl font-bold">12.5 hrs</p>
              </div>
            </div>
          </Card>
          <Card className="flex flex-col p-4 md:p-6">
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-purple-100 p-2 md:p-3">
                <Brain className="h-5 w-5 md:h-6 md:w-6 text-purple-500" />
              </div>
              <div>
                <h3 className="text-xs md:text-sm font-medium text-muted-foreground">Practice Tests</h3>
                <p className="text-xl md:text-2xl font-bold">8</p>
              </div>
            </div>
          </Card>
        </div>
        <div className="flex flex-col md:flex-row flex-1 gap-4">
          <Card className="flex-1 p-4 md:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base md:text-lg font-semibold">Recent Activity</h2>
            </div>
            <div className="flex flex-col items-center justify-center h-32 gap-2">
              <p className="text-muted-foreground text-sm text-center">No activity yet</p>
              <Button variant="link" onClick={() => router.push('/materials/library')} className="text-sm">
                Go to My Subjects to get started
              </Button>
            </div>
          </Card>

          <Card className="flex-1 p-4 md:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base md:text-lg font-semibold">Pending Tasks</h2>
            </div>
            <div className="flex items-center justify-center h-32 text-muted-foreground text-sm italic">
              Just sitting here gathering dust...
            </div>
          </Card>
        </div>
      </div>
    </SidebarInset>
  </SidebarProvider>
  );
}