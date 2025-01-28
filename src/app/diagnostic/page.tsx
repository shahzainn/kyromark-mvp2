"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AppSidebar } from "@/components/app-sidebar";
import { Textarea } from "@/components/ui/textarea";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { supabase } from "@/lib/supabaseClient";
import { Loader2 } from "lucide-react";

interface DiagnosticQuestion {
  id: number;
  topic: string;
  question: string;
  marks: number;
}

export default function DiagnosticPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [questions, setQuestions] = useState<DiagnosticQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userResponse, setUserResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [topicScores, setTopicScores] = useState<Record<string, { score: number, total: number }>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initSession = async () => {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError || !user) {
          setError("User authentication failed");
          router.push('/sign-in');
          return;
        }

        // Create a new diagnostic session
        const { data: sessionData, error: sessionError } = await supabase
          .from('diagnostic_sessions')
          .insert({
            user_id: user.id,
            subject: searchParams.get('subject'),
            created_at: new Date().toISOString()
          })
          .select()
          .single();

        if (sessionError) {
          setError("Failed to create diagnostic session");
          console.error('Error creating session:', sessionError);
          return;
        }

        setSessionId(sessionData.id);

        // Fetch one question from each topic
        const { data: topics, error: topicsError } = await supabase
          .from('topics')
          .select('name')
          .eq('subject', searchParams.get('subject'));

        if (topicsError) {
          setError("Failed to fetch topics");
          return;
        }

        if (topics) {
          const diagnosticQuestions = await Promise.all(
            topics.map(async (topic) => {
              const { data, error: questionError } = await supabase
                .from('questions')
                .select('*')
                .eq('topic', topic.name)
                .eq('subject', searchParams.get('subject'))
                .limit(1)
                .single();
                
              if (questionError) {
                console.error(`Error fetching question for topic ${topic.name}:`, questionError);
                return null;
              }
              return data;
            })
          );

          setQuestions(diagnosticQuestions.filter(q => q !== null));
        }
      } catch (err) {
        setError("An unexpected error occurred");
        console.error(err);
      }
    };

    initSession();
  }, [searchParams, router]);

  const handleSubmitAnswer = async () => {
    if (!sessionId) return;
    setLoading(true);

    try {
      const response = await fetch('/api/mark-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: questions[currentIndex].question,
          maxMarks: questions[currentIndex].marks,
          studentResponse: userResponse,
          subject: searchParams.get('subject'),
          level: searchParams.get('level'),
          board: searchParams.get('board')
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to mark question');
      }

      const feedbackData = await response.json();

      const { error: performanceError } = await supabase
        .from('topic_performance')
        .insert({
          diagnostic_session_id: sessionId,
          user_id: (await supabase.auth.getUser()).data.user?.id,
          topic: questions[currentIndex].topic,
          score: feedbackData.score,
          max_marks: questions[currentIndex].marks,
          confidence_rating: feedbackData.score / questions[currentIndex].marks
        });

      if (performanceError) {
        throw new Error('Failed to save performance data');
      }

      setTopicScores(prev => ({
        ...prev,
        [questions[currentIndex].topic]: {
          score: (prev[questions[currentIndex].topic]?.score || 0) + feedbackData.score,
          total: (prev[questions[currentIndex].topic]?.total || 0) + questions[currentIndex].marks
        }
      }));

      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setUserResponse("");
      } else {
        await generateTasks();
        router.push('/hub');
      }
    } catch (error) {
      setError("Failed to submit answer");
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateTasks = async () => {
    const weakTopics = Object.entries(topicScores)
      .map(([topic, scores]) => ({
        topic,
        confidence: scores.score / scores.total
      }))
      .sort((a, b) => a.confidence - b.confidence)
      .slice(0, 3);

    try {
      await Promise.all(
        weakTopics.map(async (topic, index) => {
          const { error: taskError } = await supabase
            .from('pending_tasks')
            .insert({
              user_id: (await supabase.auth.getUser()).data.user?.id,
              subject: searchParams.get('subject'),
              topic: topic.topic,
              priority: index + 1
            });

          if (taskError) throw taskError;
        })
      );
    } catch (error) {
      console.error('Error generating tasks:', error);
      setError("Failed to generate study tasks");
    }
  };

  if (error) {
    return (
      <SidebarProvider>
        <AppSidebar className="hidden md:block" />
        <SidebarInset>
          <div className="p-6">
            <Card>
              <CardContent className="p-6">
                <p className="text-red-500">{error}</p>
                <Button onClick={() => router.push('/hub')} className="mt-4">
                  Return to Hub
                </Button>
              </CardContent>
            </Card>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  if (questions.length === 0) {
    return (
      <SidebarProvider>
        <AppSidebar className="hidden md:block" />
        <SidebarInset>
          <div className="p-6">
            <Card>
              <CardContent className="p-6 flex justify-center items-center">
                <Loader2 className="h-8 w-8 animate-spin" />
              </CardContent>
            </Card>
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
          <h1 className="text-2xl font-bold mb-6">Diagnostic Test</h1>
          <Card>
            <CardContent className="p-6">
              <div className="mb-4">
                <p className="text-sm text-muted-foreground mb-2">
                  Question {currentIndex + 1} of {questions.length}
                </p>
                <p className="text-lg">{questions[currentIndex].question}</p>
              </div>
              <Textarea
                value={userResponse}
                onChange={(e) => setUserResponse(e.target.value)}
                placeholder="Type your answer here..."
                className="mb-4"
              />
              <Button
                onClick={handleSubmitAnswer}
                disabled={loading}
                className="w-full"
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {currentIndex === questions.length - 1 ? "Finish" : "Next Question"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}