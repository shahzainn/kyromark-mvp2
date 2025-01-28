"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AppSidebar } from "@/components/app-sidebar";
import { Textarea } from "@/components/ui/textarea";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { supabase } from "@/lib/supabaseClient";
import { Loader2 } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface PaperQuestion {
  id: number;
  question_number: number;
  question: string;
  marks: number;
}

interface PaperInfo {
  year: number;
  season: string;
  paper_number: number;
  subject: string;
  board: string;
  level: string;
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PaperPage({ params }: PageProps) {
  const resolvedParams = await params;
  const router = useRouter();
  const paperId = resolvedParams.id;
  const [questions, setQuestions] = useState<PaperQuestion[]>([]);
  const [paperInfo, setPaperInfo] = useState<PaperInfo | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userResponse, setUserResponse] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sessionScores, setSessionScores] = useState({
    totalScore: 0,
    totalMarks: 0,
    questionsAttempted: 0
  });
  const [feedback, setFeedback] = useState<{ score: number; text: string } | null>(null);

  useEffect(() => {
    const fetchPaperDetails = async () => {
      // Fetch paper info
      const { data: paperData, error: paperError } = await supabase
        .from('past_papers')
        .select(`
          year,
          season,
          paper_number,
          subject_offering_id (
            education_level_id (name),
            subject_id (name),
            exam_board_id (name)
          )
        `)
        .eq('id', paperId)
        .single();

      if (paperError) {
        console.error('Error fetching paper:', paperError);
        return;
      }

      if (!paperData?.subject_offering_id) {
        console.error('No subject offering data found');
        return;
      }

      setPaperInfo({
        year: paperData.year,
        season: paperData.season,
        paper_number: paperData.paper_number,
        // @ts-ignore
        subject: paperData.subject_offering_id.subject_id.name,
        // @ts-ignore
        board: paperData.subject_offering_id.exam_board_id.name,
        // @ts-ignore
        level: paperData.subject_offering_id.education_level_id.name
      });

      // Fetch questions
      const { data: questionData, error: questionError } = await supabase
        .from('paper_questions')
        .select(`
          id,
          question_number,
          questions (
            question,
            marks
          )
        `)
        .eq('paper_id', paperId)
        .order('question_number');

      if (questionError) {
        console.error('Error fetching questions:', questionError);
        return;
      }

      if (!questionData) {
        console.error('No question data found');
        return;
      }

      setQuestions(questionData.map(q => ({
        id: q.id,
        question_number: q.question_number,
        // @ts-ignore
        question: q.questions?.question || '',
        // @ts-ignore
        marks: q.questions?.marks || 0
      })));

      setLoading(false);
    };

    fetchPaperDetails();
  }, [paperId]);

  const handleSubmitAnswer = async () => {
    if (!paperInfo) return;
    setSubmitting(true);

    try {
      const response = await fetch('/api/mark-question', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: questions[currentIndex].question,
          maxMarks: questions[currentIndex].marks,
          studentResponse: userResponse,
          subject: paperInfo.subject,
          level: paperInfo.level,
          board: paperInfo.board
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get feedback');
      }

      const feedbackData = await response.json();
      
      setSessionScores(prev => ({
        totalScore: prev.totalScore + feedbackData.score,
        totalMarks: prev.totalMarks + questions[currentIndex].marks,
        questionsAttempted: prev.questionsAttempted + 1
      }));

      setFeedback({
        score: feedbackData.score,
        text: feedbackData.feedback
      });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setUserResponse("");
      setFeedback(null);
    }
  };

  const handleFinishPaper = async () => {
    if (!paperInfo) return;

    // Save session results
    const { error: sessionError } = await supabase
      .from('revision_sessions')
      .insert({
        user_id: (await supabase.auth.getUser()).data.user?.id,
        subject: paperInfo.subject,
        topic: `${paperInfo.season} ${paperInfo.year} Paper ${paperInfo.paper_number}`,
        total_score: sessionScores.totalScore,
        total_marks: sessionScores.totalMarks,
        performance_rating: calculatePerformanceRating(sessionScores.totalScore, sessionScores.totalMarks),
        paper_id: parseInt(paperId) // Add the paper_id to the session record
      });

    if (sessionError) {
      console.error('Error saving session:', sessionError);
    }

    router.push('/hub');
  };

  const calculatePerformanceRating = (score: number, total: number): string => {
    const percentage = (score / total) * 100;
    if (percentage < 40) return 'Poor';
    if (percentage < 60) return 'Average';
    if (percentage < 80) return 'Good';
    return 'Excellent';
  };

  if (loading) {
    return (
      <SidebarProvider>
        <AppSidebar className="hidden md:block" />
        <SidebarInset>
          <div className="p-6 flex justify-center items-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar className="hidden md:block" />
      <SidebarInset>
        <div className="p-6">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/hub">Hub</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="/materials/papers">Past Papers</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>
                  {paperInfo?.season} {paperInfo?.year} Paper {paperInfo?.paper_number}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="mt-6">
            <Card>
              <CardContent className="p-6">
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold">
                      Question {questions[currentIndex].question_number} of {questions.length}
                    </h2>
                    <span className="text-sm text-muted-foreground">
                      {questions[currentIndex].marks} marks
                    </span>
                  </div>
                  <p className="text-lg mb-4">{questions[currentIndex].question}</p>
                  <Textarea
                    value={userResponse}
                    onChange={(e) => setUserResponse(e.target.value)}
                    placeholder="Type your answer here..."
                    className="mb-4"
                    disabled={!!feedback}
                  />
                  
                  {!feedback ? (
                    <Button
                      onClick={handleSubmitAnswer}
                      disabled={submitting}
                      className="w-full"
                    >
                      {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Submit Answer
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div className={`p-4 rounded-lg ${
                        feedback.score === questions[currentIndex].marks 
                          ? 'bg-green-50 border border-green-200' 
                          : feedback.score === 0
                          ? 'bg-red-50 border border-red-200'
                          : 'bg-yellow-50 border border-yellow-200'
                      }`}>
                        <p className="font-medium mb-2">
                          Score: {feedback.score}/{questions[currentIndex].marks}
                        </p>
                        <p className="text-sm">{feedback.text}</p>
                      </div>
                      
                      <div className="flex gap-2">
                        {currentIndex < questions.length - 1 ? (
                          <Button onClick={handleNextQuestion} className="w-full">
                            Next Question
                          </Button>
                        ) : (
                          <Button 
                            onClick={handleFinishPaper}
                            className={`w-full ${
                              calculatePerformanceRating(sessionScores.totalScore, sessionScores.totalMarks) === 'Poor'
                                ? 'bg-red-600 hover:bg-red-700'
                                : 'bg-green-600 hover:bg-green-700'
                            }`}
                          >
                            Finish Paper ({sessionScores.totalScore}/{sessionScores.totalMarks})
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}