"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Cog, BookOpen, LineChart, Clock, BookCheck, Brain, LogOut } from "lucide-react";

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

export default function HubPage() {
  const router = useRouter();

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  const handleStartTask = (taskName: string) => {
    // Handle starting the task
    console.log(`Starting task: ${taskName}`);
    router.push('/study-session');
  };

  const handleSignOut = () => {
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
                  shahzainarshad06@gmail.com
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
            <div className="space-y-3 md:space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-3 md:p-4">
                <div className="flex items-center gap-3 md:gap-4">
                  <BookOpen className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm md:text-base font-medium">Mathematics Practice Test</p>
                    <p className="text-xs md:text-sm text-muted-foreground">Completed with 85% score</p>
                  </div>
                </div>
                <span className="text-xs md:text-sm text-muted-foreground">2 hours ago</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3 md:p-4">
                <div className="flex items-center gap-3 md:gap-4">
                  <BookOpen className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm md:text-base font-medium">Physics Study Session</p>
                    <p className="text-xs md:text-sm text-muted-foreground">Studied for 1.5 hours</p>
                  </div>
                </div>
                <span className="text-xs md:text-sm text-muted-foreground">5 hours ago</span>
              </div>
            </div>
          </Card>

          <Card className="flex-1 p-4 md:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base md:text-lg font-semibold">Pending Tasks</h2>
            </div>
            <div className="space-y-3 md:space-y-4">
              <Dialog>
                <DialogTrigger asChild>
                  <div className="flex items-center justify-between rounded-lg border p-3 md:p-4 cursor-pointer hover:bg-slate-50">
                    <div className="flex items-center gap-3 md:gap-4">
                      <BookOpen className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm md:text-base font-medium">Chemistry Quiz</p>
                        <p className="text-xs md:text-sm text-muted-foreground">Assigned by Mrs. Smith</p>
                      </div>
                    </div>
                    <span className="text-xs md:text-sm text-muted-foreground">Due Tomorrow</span>
                  </div>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Start Chemistry Quiz?</DialogTitle>
                    <DialogDescription>
                      Would you like to start working on this task now? This will begin your study session.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter className="flex gap-2">
                    <DialogClose asChild>
                        <Button variant="outline" className="flex-1 sm:flex-none">Cancel</Button>
                    </DialogClose>
                    <Button onClick={() => handleStartTask('Chemistry Quiz')} className="flex-1 sm:flex-none">Start Now</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Dialog>
                <DialogTrigger asChild>
                  <div className="flex items-center justify-between rounded-lg border p-3 md:p-4 cursor-pointer hover:bg-slate-50">
                    <div className="flex items-center gap-3 md:gap-4">
                      <BookOpen className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm md:text-base font-medium">Biology Review</p>
                        <p className="text-xs md:text-sm text-muted-foreground">From your study plan</p>
                      </div>
                    </div>
                    <span className="text-xs md:text-sm text-muted-foreground">Due in 2 days</span>
                  </div>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Start Biology Review?</DialogTitle>
                    <DialogDescription>
                      Would you like to start working on this task now? This will begin your study session.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter className="flex gap-2">
                    <DialogClose asChild>
                        <Button variant="outline" className="flex-1 sm:flex-none">Cancel</Button>
                    </DialogClose>
                    <Button onClick={() => handleStartTask('Biology Review')} className="flex-1 sm:flex-none">Start Now</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </Card>
        </div>
      </div>
    </SidebarInset>
  </SidebarProvider>
  );
}