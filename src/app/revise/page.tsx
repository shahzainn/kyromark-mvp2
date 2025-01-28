"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AppSidebar } from "@/components/app-sidebar";
import { Textarea } from "@/components/ui/textarea";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogClose, DialogDescription } from "@/components/ui/dialog";
import { Flag, LogOut, Home } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/lib/supabaseClient";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";

// Add this type for the feedback response
type FeedbackResponse = {
  score: number;
  feedback: string;
};

function ReviseContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [questions, setQuestions] = useState<Array<{question: string, marks: number}>>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userResponse, setUserResponse] = useState("");
  const [feedback, setFeedback] = useState({ score: 0, text: "" });
  const [loading, setLoading] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [sessionScores, setSessionScores] = useState({
    totalScore: 0,
    totalMarks: 0,
    questionsAttempted: 0
  });

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error || !session) {
        router.push('/sign-in');
        return;
      }
      
      // @ts-ignore
      setUserEmail(session.user.email);
    };

    checkUser();
  }, [router]);

  useEffect(() => {
    const fetchQuestions = async () => {
      const level = searchParams.get('level');
      const subject = searchParams.get('subject');
      const board = searchParams.get('board');
      const topic = searchParams.get('topic');

      if (!subject || !board || !topic) {
        console.error('Missing required parameters');
        router.push('/hub');
        return;
      }

      // First get the topic ID
      const { data: topicData, error: topicError } = await supabase
        .from('topics')
        .select('id')
        .eq('name', topic)
        .single();

      if (topicError) {
        console.error('Error fetching topic:', topicError);
        return;
      }

      const { data, error } = await supabase
        .from('questions')
        .select('question, marks')
        .eq('subject', subject)
        .eq('exam_board', board)
        .eq('topic_id', topicData.id);

      if (error) {
        console.error('Error fetching questions:', error);
        return;
      }

      if (data) {
        setQuestions(data);
      }
    };

    fetchQuestions();
  }, [searchParams, router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/sign-in');
  };

  const calculatePerformanceRating = (score: number, total: number): string => {
    const percentage = (score / total) * 100;
    if (percentage < 40) return 'Poor';
    if (percentage < 60) return 'Average';
    if (percentage < 80) return 'Good';
    return 'Excellent';
  };

  const saveSession = async () => {
    if (sessionScores.questionsAttempted === 0) return;

    const performanceRating = calculatePerformanceRating(
      sessionScores.totalScore,
      sessionScores.totalMarks
    );

    const { error } = await supabase
      .from('revision_sessions')
      .insert({
        user_id: (await supabase.auth.getUser()).data.user?.id,
        subject: searchParams.get('subject'),
        topic: searchParams.get('topic'),
        board: searchParams.get('board'),
        total_score: sessionScores.totalScore,
        total_marks: sessionScores.totalMarks,
        performance_rating: performanceRating,
        is_redo: searchParams.get('isRedo') === 'true',
        parent_session_id: searchParams.get('isRedo') === 'true' && searchParams.get('parentSessionId') 
        // @ts-ignore
          ? parseInt(searchParams.get('parentSessionId'))
          : null
      });

    if (error) {
      console.error('Error storing session:', error);
    }
  };

  const handleSubmitResponse = async () => {
    setLoading(true);
    setHasSubmitted(true);

    try {
      const response = await fetch('/api/mark-question', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: questions[currentQuestionIndex].question,
          maxMarks: questions[currentQuestionIndex].marks,
          level: searchParams.get('level'),
          subject: searchParams.get('subject'),
          board: searchParams.get('board'),
          studentResponse: userResponse,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get feedback');
      }

      const feedbackData: FeedbackResponse = await response.json();
      
      // Update session scores
      setSessionScores(prev => ({
        totalScore: prev.totalScore + feedbackData.score,
        totalMarks: prev.totalMarks + questions[currentQuestionIndex].marks,
        questionsAttempted: prev.questionsAttempted + 1
      }));

      setFeedback({
        score: feedbackData.score,
        text: feedbackData.feedback,
      });
    } catch (error) {
      console.error('Error getting feedback:', error);
      setFeedback({
        score: 0,
        text: "Sorry, there was an error generating feedback. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSkipQuestion = () => {
    setFeedback({ score: 0, text: "" });
    setUserResponse("");
    setHasSubmitted(false);
    setCurrentQuestionIndex((prevIndex) => (prevIndex + 1) % questions.length);
  };

  const handleFinishRevision = async () => {
    await saveSession();
    router.push('/hub');
  };

  if (questions.length === 0) {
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
          <div className="flex justify-center items-center h-screen">
            <Skeleton className="w-[600px] h-[400px]" />
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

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
                  <BreadcrumbLink href="/hub">
                    {userEmail}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Revise</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" className="gap-2" onClick={() => router.push('/hub')}>
              <Home className="h-4 w-4" />
              <span>Back to Hub</span>
            </Button>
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
          </div>
        </header>
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-6 bg-gray-50">
          <Card className="w-full max-w-2xl relative">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" className="absolute top-4 right-4">
                  <Flag className="w-5 h-5" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Report an Issue</DialogTitle>
                </DialogHeader>
                <Input placeholder="Describe the issue..." className="mb-4" />
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button>Report</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <CardContent className="p-6">
              <h1 className="text-2xl font-bold mb-4">Revise</h1>
              <div className="mb-4">
                <p className="text-lg">
                  {questions[currentQuestionIndex]?.question} <span className="font-bold">({questions[currentQuestionIndex]?.marks})</span>
                </p>
              </div>
              {!hasSubmitted ? (
                <>
                  <Textarea
                    placeholder="Type your answer here..."
                    value={userResponse}
                    onChange={(e) => setUserResponse(e.target.value)}
                    className="mb-4"
                    disabled={loading}
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSubmitResponse}
                      className="bg-[rgb(59,130,246)] text-white hover:bg-[rgb(59,130,246)]/90"
                      disabled={loading}
                    >
                      Submit Answer
                    </Button>
                    <Button
                      onClick={handleSkipQuestion}
                      className="bg-gray-200 text-black hover:bg-gray-300"
                      disabled={loading}
                    >
                      Skip
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-gray-100 rounded-md">
                    <h3 className="font-semibold mb-2">Your Response:</h3>
                    <p>{userResponse}</p>
                  </div>
                  
                  {loading ? (
                    <div className="space-y-3">
                      <Skeleton className="w-[250px] h-[20px] rounded-full" />
                      <Skeleton className="w-[400px] h-[20px] rounded-full" />
                      <Skeleton className="w-[300px] h-[20px] rounded-full" />
                    </div>
                  ) : (
                    <div className="p-6 bg-white rounded-lg border border-gray-200 shadow-sm">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold">Feedback</h3>
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                          Marks: {feedback.score}/{questions[currentQuestionIndex]?.marks}
                        </span>
                      </div>
                      <p className="text-gray-700">{feedback.text}</p>
                    </div>
                  )}
                  
                  {!loading && (
                    <div className="flex gap-2">
                      <Button
                        onClick={handleSkipQuestion}
                        className="bg-[rgb(59,130,246)] text-white hover:bg-[rgb(59,130,246)]/90"
                      >
                        Next Question
                      </Button>
                      <Button
                        onClick={handleFinishRevision}
                        className={`text-white ${
                          sessionScores.questionsAttempted > 0 && 
                          calculatePerformanceRating(sessionScores.totalScore, sessionScores.totalMarks) === 'Poor'
                            ? 'bg-red-600 hover:bg-red-700'
                            : 'bg-green-600 hover:bg-green-700'
                        }`}
                      >
                        Finish Revision {sessionScores.questionsAttempted > 0 && `(${sessionScores.totalScore}/${sessionScores.totalMarks})`}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function RevisePage() {
  return (
    <Suspense>
      <ReviseContent />
    </Suspense>
  );
}