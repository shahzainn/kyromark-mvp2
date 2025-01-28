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
import { GraduationCap, BookOpen, School, LogOut, ArrowLeft, FileText } from "lucide-react";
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
import { supabase } from "@/lib/supabaseClient";

interface PastPaper {
  id: number;
  paper_number: number;
  year: number;
  season: string;
  total_marks: number;
  subject_offering_id: {
    education_level_id: {
      name: string;
    };
    subject_id: {
      name: string;
    };
    exam_board_id: {
      name: string;
    };
  };
}

type GroupedSubjects = {
  [key: string]: {
    name: string;
    boards: string[];
  }[];
};

export default function PastPapersPage() {
  const router = useRouter();
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedBoard, setSelectedBoard] = useState<string | null>(null);
  const [papers, setPapers] = useState<PastPaper[]>([]);
  const [subjects, setSubjects] = useState<GroupedSubjects>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSubjects() {
      const { data, error } = await supabase
        .from('subject_offerings')
        .select(`
          education_level:education_levels(name),
          subject:subjects(name),
          exam_board:exam_boards(name)
        `)
        .eq('is_active', true);

      if (error) {
        console.error('Error fetching subjects:', error);
        return;
      }

      const groupedSubjects = (data || []).reduce((acc: GroupedSubjects, item) => {
        // @ts-ignore
        const level = item.education_level?.name;
        // @ts-ignore
        const subjectName = item.subject?.name;
        // @ts-ignore
        const boardName = item.exam_board?.name;

        if (!level || !subjectName || !boardName) {
          return acc;
        }

        if (!acc[level]) {
          acc[level] = [];
        }

        let subject = acc[level].find(s => s.name === subjectName);
        if (!subject) {
          subject = { name: subjectName, boards: [] };
          acc[level].push(subject);
        }

        if (!subject.boards.includes(boardName)) {
          subject.boards.push(boardName);
        }

        return acc;
      }, {});

      setSubjects(groupedSubjects);
      setLoading(false);
    }

    fetchSubjects();
  }, []);

  useEffect(() => {
    const fetchPapers = async () => {
      if (!selectedLevel || !selectedSubject || !selectedBoard) {
        setPapers([]);
        return;
      }

      const { data: subjectOfferings, error: offeringError } = await supabase
        .from('subject_offerings')
        .select(`
          id,
          education_level_id:education_levels!inner(name),
          subject_id:subjects!inner(name),
          exam_board_id:exam_boards!inner(name)
        `)
        .eq('education_level_id.name', selectedLevel)
        .eq('subject_id.name', selectedSubject)
        .eq('exam_board_id.name', selectedBoard)
        .eq('is_active', true);

      if (offeringError) {
        console.error('Error fetching subject offering:', offeringError);
        return;
      }

      if (!subjectOfferings || subjectOfferings.length === 0) {
        console.error('Subject offering not found');
        setPapers([]);
        return;
      }

      // Debug log to see what offering we're using
      console.log('Selected offering:', subjectOfferings[0]);

      // Get papers for this specific subject offering
      const { data: paperData, error } = await supabase
        .from('past_papers')
        .select(`
          id,
          paper_number,
          year,
          season,
          total_marks,
          subject_offering_id
        `)
        .eq('subject_offering_id', subjectOfferings[0].id)
        .order('year', { ascending: false })
        .order('season');

      // Debug log to see what papers we're getting
      console.log('Fetched papers:', paperData);

      if (error) {
        console.error('Error fetching papers:', error);
        return;
      }

      setPapers(paperData || []);
    };

    fetchPapers();
  }, [selectedLevel, selectedSubject, selectedBoard]);

  const handleSelectLevel = (level: string) => {
    setSelectedLevel(level);
    setSelectedSubject(null);
    setSelectedBoard(null);
  };

  const handleSelectSubject = (subject: string) => {
    setSelectedSubject(subject);
    setSelectedBoard(null);
  };

  const handleSelectBoard = (board: string) => {
    setSelectedBoard(board);
  };

  const handleBack = () => {
    if (selectedBoard) {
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
            {(selectedLevel || selectedSubject || selectedBoard) && (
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
                  }}>
                    Past Papers
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {selectedLevel && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="#" onClick={() => {
                        setSelectedSubject(null);
                        setSelectedBoard(null);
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
                      <BreadcrumbLink href="#" onClick={() => setSelectedBoard(null)}>
                        {selectedSubject}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                  </>
                )}
                {selectedBoard && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{selectedBoard}</BreadcrumbPage>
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

              {selectedLevel && !selectedSubject && subjects[selectedLevel]?.map((subject) => (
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
              
              {selectedSubject && !selectedBoard && subjects[selectedLevel ?? '']?.find((s: { name: string }) => s.name === selectedSubject)?.boards.map((board: string) => (
                <Card key={board} className="group hover:border-blue-500 transition-all transform hover:scale-[1.02] cursor-pointer" onClick={() => handleSelectBoard(board)}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="rounded-lg bg-blue-50 p-3">
                        <School className="h-6 w-6 text-blue-500" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{board}</h3>
                        <p className="text-sm text-muted-foreground">Select to view papers</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {selectedBoard && papers.length > 0 ? papers.map((paper) => (
                <Dialog key={paper.id}>
                  <DialogTrigger asChild>
                    <Card className="group hover:border-blue-500 transition-all transform hover:scale-[1.02] cursor-pointer">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="rounded-lg bg-blue-50 p-3">
                            <FileText className="h-6 w-6 text-blue-500" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg">
                              {paper.season} {paper.year} - Paper {paper.paper_number}
                            </h3>
                            <p className="text-sm text-muted-foreground">{paper.total_marks} marks</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Begin Paper</DialogTitle>
                      <DialogDescription>
                        You&apos;ve selected {paper.season} {paper.year} Paper {paper.paper_number}. 
                        This paper is worth {paper.total_marks} marks. Ready to start?
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex gap-2">
                      <DialogClose asChild>
                        <Button variant="outline" className="flex-1 sm:flex-none">Cancel</Button>
                      </DialogClose>
                      <Button 
                        onClick={() => router.push(`/papers/${paper.id}`)} 
                        className="flex-1 sm:flex-none"
                      >
                        Start Paper
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )) : selectedBoard && (
                <div className="col-span-full text-center p-8 text-gray-500">
                  <p className="text-lg font-medium">Well, this is awkward...</p>
                  <p>Looks like these papers are as elusive as my motivation during exam season! 📚🤷‍♂️</p>
                </div>
              )}
            </div>
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}