"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { GraduationCap, BookOpen, School, LogOut, ChevronDown, ArrowLeft, BookMarked } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/lib/supabaseClient";

type GroupedSubjects = {
  [key: string]: {
    name: string;
    boards: string[];
    topics: string[];
  }[];
};

export default function MySubjectsPage() {
  const router = useRouter();
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedBoard, setSelectedBoard] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [subjects, setSubjects] = useState<GroupedSubjects>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSubjects() {
      const { data, error } = await supabase
        .from('subject_offerings')
        .select(`
          education_level:education_levels(name),
          subject:subjects(name),
          exam_board:exam_boards(name),
          topics(name)
        `)
        .eq('is_active', true);

      if (error) {
        console.error('Error fetching subjects:', error);
        return;
      }

      // Group the data by education level and subject
      const groupedSubjects = data.reduce((acc, item) => {
        // @ts-ignore
        const level = item.education_level?.name;
        // @ts-ignore
        const subjectName = item.subject?.name;
        // @ts-ignore
        const boardName = item.exam_board?.name;
        // @ts-ignore
        const topics = item.topics?.map(t => t.name) || [];

        if (!level || !subjectName || !boardName) {
          return acc;
        }

        if (!acc[level]) {
          acc[level] = [];
        }

        // Find or create the subject entry
        let subject = acc[level].find(s => s.name === subjectName);
        if (!subject) {
          subject = { name: subjectName, boards: [], topics: [] };
          acc[level].push(subject);
        }

        // Add board if it doesn't exist
        if (!subject.boards.includes(boardName)) {
          subject.boards.push(boardName);
        }

        // Add topics if they don't exist
        topics.forEach(topic => {
          if (!subject.topics.includes(topic)) {
            subject.topics.push(topic);
          }
        });

        return acc;
      }, {} as GroupedSubjects);

      console.log('Grouped Subjects:', groupedSubjects); // Add this for debugging
      setSubjects(groupedSubjects);
      setLoading(false);
    }

    fetchSubjects();
  }, []);

  const handleSelectLevel = (level: string) => {
    setSelectedLevel(level);
    setSelectedSubject(null);
    setSelectedBoard(null);
    setSelectedTopic(null);
  };

  const handleSelectSubject = (subject: string) => {
    setSelectedSubject(subject);
    setSelectedBoard(null);
    setSelectedTopic(null);
  };

  const handleSelectBoard = (board: string) => {
    setSelectedBoard(board);
    setSelectedTopic(null);
  };

  const handleSelectTopic = (topic: string) => {
    setSelectedTopic(topic);
  };

  const handleBack = () => {
    if (selectedTopic) {
      setSelectedTopic(null);
    } else if (selectedBoard) {
      setSelectedBoard(null);
    } else if (selectedSubject) {
      setSelectedSubject(null);
    } else if (selectedLevel) {
      setSelectedLevel(null);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/sign-in');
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
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-4 bg-white border-b">
          <div className="flex items-center gap-2">
            {(selectedLevel || selectedSubject || selectedBoard || selectedTopic) && (
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleBack}
                className="mr-2"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#" onClick={() => {
                    setSelectedLevel(null);
                    setSelectedSubject(null);
                    setSelectedBoard(null);
                    setSelectedTopic(null);
                  }}>
                    Materials Library
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {selectedLevel && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="#" onClick={() => {
                        setSelectedSubject(null);
                        setSelectedBoard(null);
                        setSelectedTopic(null);
                      }}>
                        {selectedLevel}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                  </>
                )}
                {selectedSubject && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="#" onClick={() => {
                        setSelectedBoard(null);
                        setSelectedTopic(null);
                      }}>
                        {selectedSubject}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                  </>
                )}
                {selectedBoard && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="#" onClick={() => setSelectedTopic(null)}>
                        {selectedBoard}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                  </>
                )}
                {selectedTopic && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{selectedTopic}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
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

        <div className="flex flex-1 flex-col gap-4 p-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">Loading...</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {!selectedLevel && ["GCSE", "A Level"].map((level) => (
                <Card key={level} className="group hover:border-blue-500 transition-all transform hover:scale-[1.02] cursor-pointer" onClick={() => handleSelectLevel(level)}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="rounded-lg bg-blue-50 p-3">
                        <GraduationCap className="h-6 w-6 text-blue-500" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{level}</h3>
                        <p className="text-sm text-muted-foreground">Select to view subjects</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {selectedLevel && !selectedSubject && subjects[selectedLevel as keyof typeof subjects]?.map((subject) => (
                <Card key={subject.name} className="group hover:border-blue-500 transition-all transform hover:scale-[1.02] cursor-pointer" onClick={() => handleSelectSubject(subject.name)}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="rounded-lg bg-blue-50 p-3">
                        <BookOpen className="h-6 w-6 text-blue-500" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{subject.name}</h3>
                        <p className="text-sm text-muted-foreground">{subject.boards.length} exam boards available</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {selectedSubject && !selectedBoard && subjects[selectedLevel as keyof typeof subjects]
                ?.find(s => s.name === selectedSubject)
                ?.boards.map((board) => (
                  <Card key={board} className="group hover:border-blue-500 transition-all transform hover:scale-[1.02] cursor-pointer" onClick={() => handleSelectBoard(board)}>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="rounded-lg bg-blue-50 p-3">
                          <School className="h-6 w-6 text-blue-500" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{board}</h3>
                          <p className="text-sm text-muted-foreground">Select to view topics</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
              ))}

              {selectedBoard && !selectedTopic && subjects[selectedLevel as keyof typeof subjects]
                ?.find(s => s.name === selectedSubject)
                ?.topics.map((topic) => (
                  <Dialog key={topic}>
                    <DialogTrigger asChild>
                      <Card className="group hover:border-blue-500 transition-all transform hover:scale-[1.02] cursor-pointer">
                        <CardContent className="p-6">
                          <div className="flex items-center gap-4">
                            <div className="rounded-lg bg-blue-50 p-3">
                              <BookMarked className="h-6 w-6 text-blue-500" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg">{topic}</h3>
                              <p className="text-sm text-muted-foreground">Click to start learning</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Begin Your Journey</DialogTitle>
                        <DialogDescription>
                          You've selected {selectedLevel} {selectedSubject} ({selectedBoard}) - {topic}. Ready to start learning?
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter className="flex gap-2">
                        <DialogClose asChild>
                          <Button variant="outline" className="flex-1 sm:flex-none">Cancel</Button>
                        </DialogClose>
                        <Button onClick={() => {
                          const searchParams = new URLSearchParams({
                            level: selectedLevel!,
                            subject: selectedSubject!,
                            board: selectedBoard!,
                            topic: topic
                          });
                          router.push(`/revise?${searchParams.toString()}`);
                        }} className="flex-1 sm:flex-none">Start Learning</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
              ))}
            </div>
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}