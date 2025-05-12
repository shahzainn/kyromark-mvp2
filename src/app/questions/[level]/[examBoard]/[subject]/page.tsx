"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { 
  ArrowLeft, 
  Timer, 
  AlertCircle, 
  Save, 
  Send,
  CheckCircle,
  HelpCircle,
  ChevronRight,
  Brain,
  Lightbulb,
  Flag,
  Target,
  Folder,
  BookOpen,
  Clock
} from "lucide-react";
import Link from "next/link";
import React from "react";
import Image from "next/image";
import { useToast } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { supabase } from "@/lib/supabaseClient";
import { ScrollArea } from "@/components/ui/scroll-area";

// Static question for MVP
const sampleQuestion = {
  question: "Explain how the fetch-execute cycle works in a computer system.",
  marks: 6,
  guidance: "In your answer you should:\n• Describe each stage of the cycle\n• Explain the role of registers\n• Consider how the cycle repeats",
  examTips: [
    "Structure your answer with clear paragraphs",
    "Use technical terminology accurately",
    "Link concepts together logically"
  ],
  keyPoints: [
    "Consider the main stages",
    "Think about memory interaction",
    "Include register roles"
  ]
};

type QuestionFeedback = {
  mark: number;
  totalMarks: number;
  grade: string;
  overallFeedback: string;
  pointsAwarded: Array<{
    point: string;
    marks: number;
    maxMarks: number;
  }>;
  improvements: string[];
};

// Add sample feedback for MVP
const sampleFeedback: QuestionFeedback = {
  mark: 5,
  totalMarks: 6,
  grade: "A",
  overallFeedback: "Strong answer demonstrating good understanding of the fetch-execute cycle. Could improve by providing more detail about the role of specific registers.",
  pointsAwarded: [
    { point: "Clear explanation of cycle stages", marks: 2, maxMarks: 2 },
    { point: "Basic coverage of register roles", marks: 1, maxMarks: 2 },
    { point: "Good explanation of cycle repetition", marks: 2, maxMarks: 2 }
  ],
  improvements: [
    "Include specific examples of registers like MAR and MDR",
    "Consider mentioning the role of the control unit",
    "Add more detail about how instructions are decoded"
  ]
};

type QuestionParams = {
  level: string;
  examBoard: string;
  subject: string;
};

type SubjectOffering = {
  id: number;
  level: string;
  subject: string;
  topic: string;
};

// Rename type to be model-agnostic
type AIFeedback = {
  mark: number;
  totalMarks: number;
  grade: string;
  overallFeedback: string;
  pointsAwarded: Array<{
    point: string;
    marks: number;
    maxMarks: number;
  }>;
  improvements: string[];
};

// Optimized prompt template for GPT-4
const getMarkingPrompt = (examBoard: string, level: string, subject: string) => `You are an expert examiner for ${examBoard} ${level} ${subject}. Your task is to mark the following exam answer and provide detailed feedback. When marking, follow these principles:
- Award marks for demonstrating understanding of key concepts, even if the explanation could be more detailed
- Look for evidence of knowledge rather than focusing on what's missing
- Consider the time pressure students are under and that they may use simpler language
- Award full marks when core concepts are demonstrated, even if not exhaustively explained
- Maintain realistic standards aligned with actual exam marking, avoiding overly strict interpretation

CONTEXT:
- Question: {question}
- Total Marks: {totalMarks}
- Student Answer: {answer}

INSTRUCTIONS:
1. Analyze the answer thoroughly
2. Award marks based on technical accuracy, clarity, and completeness
3. Provide specific feedback on strengths and areas for improvement
4. Use official mark scheme criteria
5. Be fair and consistent in marking

REQUIRED OUTPUT FORMAT (JSON):
{
  "mark": (number between 0 and {totalMarks}),
  "totalMarks": {totalMarks},
  "grade": (A*/A/B/C/D/E/U based on mark percentage),
  "overallFeedback": (2-3 clear sentences),
  "pointsAwarded": [
    {
      "point": (specific achievement),
      "marks": (marks given),
      "maxMarks": (max possible)
    }
  ],
  "improvements": [
    (specific improvement suggestion),
    (another suggestion),
    (final suggestion)
  ]
}

Remember to:
- Be precise and specific in feedback
- Link marks to concrete examples from the answer
- Provide actionable improvement suggestions
- Maintain consistent grading standards

Now, please analyze the answer and provide your feedback in the exact JSON format specified above.`;

// Add type for topic groups
type TopicGroup = {
  name: string;
  description: string;
  topics: string[];
};

type QuestionType = {
  id: number;
  topic_id: number;
  question: string;
  mark: number;
};

// Generic question helpers
const genericQuestionHelpers = {
  guidance: "In your answer you should:\n• Structure your response clearly\n• Use technical terminology accurately\n• Provide relevant examples where appropriate",
  examTips: [
    "Read the question carefully before answering",
    "Plan your response before writing",
    "Make sure to address all parts of the question"
  ],
  keyPoints: [
    "Include key terminology",
    "Provide clear explanations",
    "Link concepts together"
  ]
};

export default function QuestionsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const params = useParams() as QuestionParams;
  const [answer, setAnswer] = useState("");
  const [timeSpent, setTimeSpent] = useState(0);
  const [isAnswerSaved, setIsAnswerSaved] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [showTips, setShowTips] = useState(true);
  const [showAreas, setShowAreas] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState<QuestionFeedback | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [topics, setTopics] = useState<Array<{ id: number; topic: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [questions, setQuestions] = useState<QuestionType[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<QuestionType | null>(null);
  const [displaySubjectName, setDisplaySubjectName] = useState<string>("");

  // Slugification function (should match the one on the home page)
  const createSubjectSlug = (subjectName: string): string => {
    return subjectName
      .toLowerCase()
      .replace(/\\s+/g, '-')      // 1. Replace spaces with hyphens
      .replace(/[^a-z0-9-]+/g, '') // 2. Remove invalid characters
      .replace(/-+/g, '-');      // 3. Collapse consecutive hyphens
  };

  // Update the topic fetching effect to find the correct subject name first
  useEffect(() => {
    async function fetchCorrectSubjectAndTopics() {
      setIsLoading(true);
      let actualSubjectName = "";
      
      try {
        const combinedLevel = `${params.examBoard.toUpperCase()} ${params.level.toLowerCase() === 'alevel' ? 'A Level' : params.level.toUpperCase()}`;
        const subjectSlugFromUrl = params.subject;
        
        // 1. Fetch unique subject names for the level/board
        const { data: subjectData, error: subjectError } = await supabase
          .from('subject_offering')
          .select('subject')
          .eq('level', combinedLevel)
          .limit(500); // Adjust limit if needed

        if (subjectError) throw subjectError;

        // 2. Find the subject whose slug matches the URL slug
        const uniqueSubjects = [...new Set(subjectData.map(item => item.subject))];
        for (const subjectName of uniqueSubjects) {
          if (createSubjectSlug(subjectName) === subjectSlugFromUrl) {
            actualSubjectName = subjectName;
            break;
          }
        }

        if (!actualSubjectName) {
          throw new Error(`Could not find a subject matching slug: ${subjectSlugFromUrl}`);
        }
        
        setDisplaySubjectName(actualSubjectName); // Store for display

        // 3. Fetch topics using the correct subject name
        const { data: topicData, error: topicError } = await supabase
          .from('subject_offering')
          .select('id, topic')
          .eq('level', combinedLevel)
          .eq('subject', actualSubjectName) // Use the found name
          .order('topic');

        if (topicError) throw topicError;

        setTopics(topicData);

      } catch (error: any) {
        console.error('Error fetching subject/topics:', error);
        toast({
          title: "Error Loading Data",
          description: error.message || "Failed to load subject or topics. Please try again later.",
          variant: "destructive",
        });
        setTopics([]); // Clear topics on error
        setDisplaySubjectName("Error"); // Indicate error in display
      } finally {
        setIsLoading(false);
      }
    }

    fetchCorrectSubjectAndTopics();
  }, [params.level, params.examBoard, params.subject, toast]); // Dependencies remain the same

  // Calculate total time based on marks (1 minute per mark)
  const totalTimeAllowed = currentQuestion ? currentQuestion.mark * 60 : 0;

  // Timer effect - only run when not showing feedback
  useEffect(() => {
    if (!showFeedback) {
      const timer = setInterval(() => {
        setTimeSpent(prev => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [showFeedback]);

  // Word count effect
  useEffect(() => {
    setWordCount(answer.trim().split(/\s+/).filter(Boolean).length);
  }, [answer]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSave = () => {
    setIsAnswerSaved(true);
    // Simulate saving to backend
    setTimeout(() => setIsAnswerSaved(false), 2000);
  };

  const handleSubmit = async () => {
    if (!currentQuestion) {
      toast({
        title: "No Question Selected",
        description: "Please select a topic and question first.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const prompt = getPromptForQuestion(currentQuestion, answer);

      const response = await fetch('/api/mark-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'You are an expert examiner. Provide feedback in the exact JSON format requested.'
            },
            {
              role: 'user',
              content: prompt
            }
          ]
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to get feedback');
      }

      const feedback = await response.json();
      setFeedback(feedback);
      setShowFeedback(true);
    } catch (error: any) {
      console.error('Error getting feedback:', error);
      toast({
        title: "Error Marking Answer",
        description: error.message || "Please try again later",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update timer calculation
  const timeLeft = Math.max(0, totalTimeAllowed - timeSpent);
  const timeWarning = timeSpent > (totalTimeAllowed * 0.8);

  const getTimerColor = (timeSpent: number) => {
    const percentageUsed = (timeSpent / totalTimeAllowed) * 100;
    if (percentageUsed >= 75) return 'bg-red-500/10 text-red-400';
    if (percentageUsed >= 50) return 'bg-orange-500/10 text-orange-400';
    if (percentageUsed >= 25) return 'bg-amber-500/10 text-amber-400';
    return 'bg-white/5 text-gray-300';
  };

  const getTimerBarColor = (timeSpent: number) => {
    const percentageUsed = (timeSpent / totalTimeAllowed) * 100;
    if (percentageUsed >= 75) return 'bg-red-500';
    if (percentageUsed >= 50) return 'bg-orange-500';
    if (percentageUsed >= 25) return 'bg-amber-500';
    return 'bg-blue-500';
  };

  // Update fetchQuestionsForTopic to match DB structure
  const fetchQuestionsForTopic = async (topicId: number) => {
    try {
      const { data, error } = await supabase
        .from('questions')
        .select('id, topic_id, question, mark')
        .eq('topic_id', topicId)
        .order('id');

      if (error) {
        throw error;
      }

      return data as QuestionType[];
    } catch (error: any) {
      console.error('Error fetching questions:', error);
      toast({
        title: "Error Loading Questions",
        description: "Failed to load questions. Please try again later.",
        variant: "destructive",
      });
      return [];
    }
  };

  // Modify the topic selection handler
  const handleTopicSelect = async (topic: string, topicId: number) => {
    setSelectedTopic(topic);
    setSelectedTopicId(topicId);
    
    // Reset states
    setAnswer("");
    setTimeSpent(0);
    setShowFeedback(false);
    setFeedback(null);
    setCurrentQuestionIndex(0);
    
    // Fetch questions for the selected topic
    const fetchedQuestions = await fetchQuestionsForTopic(topicId);
    setQuestions(fetchedQuestions);
    
    if (fetchedQuestions.length > 0) {
      setCurrentQuestion(fetchedQuestions[0]);
    } else {
      toast({
        title: "No Questions Available",
        description: "There are no questions available for this topic yet.",
        variant: "destructive",
      });
    }
  };

  // Add function to move to next question
  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setCurrentQuestion(questions[currentQuestionIndex + 1]);
      setAnswer("");
      setTimeSpent(0);
      setShowFeedback(false);
      setFeedback(null);
    } else {
      toast({
        title: "All Questions Completed",
        description: "You have completed all questions in this topic.",
      });
    }
  };

  // Replace the static question with the current question
  const questionToShow = currentQuestion ? {
    ...currentQuestion,
    marks: currentQuestion.mark,
    guidance: genericQuestionHelpers.guidance,
    examTips: genericQuestionHelpers.examTips,
    keyPoints: genericQuestionHelpers.keyPoints
  } : {
    question: "Please select a topic to start practicing questions.",
    marks: 0,
    guidance: "",
    examTips: [],
    keyPoints: []
  };

  // Update the marking prompt
  const getPromptForQuestion = (question: QuestionType, answer: string) => {
    return getMarkingPrompt(
      params.examBoard.toUpperCase(),
      params.level.toUpperCase(),
      params.subject.split("-").map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(" ")
    )
      .replace("{question}", question.question)
      .replace(/{totalMarks}/g, question.mark.toString())
      .replace("{answer}", answer.trim());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-blue-950">
      <Toaster />
      {/* Header */}
      <div className="bg-white/5 sm:backdrop-blur-sm border-b border-white/10 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <Link 
                href="/home"
                className="flex items-center gap-2.5 text-gray-300 hover:text-white transition-all duration-300 hover:-translate-x-0.5"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="text-sm font-medium">Back</span>
              </Link>
              <div className="hidden sm:block h-4 w-px bg-white/10" />
              <Image
                src="/whitelogo.svg"
                alt="KyroMark Logo"
                width={90}
                height={22}
                priority
                className="h-[22px] w-auto opacity-90 hover:opacity-100 transition-opacity duration-300"
              />
            </div>
            <div className="hidden sm:flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-all duration-300 ${
                getTimerColor(timeSpent)
              }`}>
                <Timer className="h-3.5 w-3.5" />
                <span className="font-medium tabular-nums">{formatTime(timeLeft)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-6xl mx-auto">
          {/* Navigation Breadcrumb - Make it scrollable on mobile */}
          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-400 mb-4 animate-in fade-in slide-in-from-left duration-500 overflow-x-auto pb-2 no-scrollbar">
            <div className="flex items-center gap-2 flex-nowrap min-w-max">
              <span>{params.level.toUpperCase()}</span>
              <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
              <span>{params.examBoard.toUpperCase()}</span>
              <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="text-gray-200 font-medium whitespace-nowrap">
                {displaySubjectName}
              </span>
              {selectedTopic && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
                  <span className="text-blue-400 font-medium whitespace-nowrap">
                    {selectedTopic}
                  </span>
                </>
              )}
            </div>
          </div>

          {!selectedTopic ? (
            // Topic Selection View - Improve mobile layout
            <div className="space-y-6">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-0 mb-6 sm:mb-8">
                  <div>
                    <h2 className="text-xl font-semibold text-white mb-2">Topic Selection</h2>
                    <p className="text-gray-400 text-sm sm:text-base">Choose a topic to practice questions from {displaySubjectName}</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 text-blue-400 text-sm self-start sm:self-center">
                    <BookOpen className="h-4 w-4" />
                    <span>{topics.length} Topics</span>
                  </div>
                </div>

                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent" />
                  </div>
                ) : topics.length > 0 ? (
                  <ScrollArea className="h-[400px] sm:h-[500px] pr-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {topics.map((topicItem) => (
                        <button
                          key={topicItem.id}
                          onClick={() => handleTopicSelect(topicItem.topic, topicItem.id)}
                          className="group relative overflow-visible rounded-lg bg-gradient-to-br from-gray-800/50 to-gray-900/50 hover:from-blue-900/50 hover:to-blue-950/50 transition-all duration-300 border border-white/5 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/10"
                        >
                          <div className="p-3">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                                <Folder className="h-4 w-4" />
                              </div>
                              <div className="flex-1 min-w-0 relative">
                                <h4 className="font-medium text-sm text-gray-200 group-hover:text-white transition-colors truncate">
                                  {topicItem.topic}
                                </h4>
                                <div className="absolute left-0 right-0 -top-2 opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 pointer-events-none z-10">
                                  <div className="bg-gray-900/95 text-white text-sm font-medium p-2 rounded-lg shadow-xl whitespace-normal break-words">
                                    {topicItem.topic}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-blue-500/50 via-blue-400/50 to-blue-500/50 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      ))}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="text-center py-12">
                    <div className="flex flex-col items-center gap-4">
                      <BookOpen className="h-12 w-12 text-gray-500" />
                      <div>
                        <p className="text-gray-300 font-medium mb-1">No Topics Available</p>
                        <p className="text-gray-400 text-sm">There are no topics available for this subject yet.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            // Question View - existing code
            <>
              {/* Exam Paper Header */}
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-3 mb-6 animate-in fade-in slide-in-from-top duration-700">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center gap-1.5 text-sm text-blue-400 font-medium bg-blue-500/10 px-2.5 py-1 rounded-full">
                      <Brain className="h-3.5 w-3.5" />
                      AI-Powered
                    </div>
                    <div className="text-sm text-gray-300 font-medium">
                      {selectedTopic || "Topic"}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-gray-400">
                    <Timer className="h-3.5 w-3.5" />
                    <span>Time: 6 mins</span>
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-[1fr,300px] gap-6">
                {/* Main Question Area */}
                <div className="space-y-6">
                  {!showFeedback ? (
                    /* Question Paper */
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 sm:p-6 shadow-lg">
                      <div className="space-y-6">
                        {/* Question Section */}
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <h2 className="text-lg font-semibold text-white">Question {currentQuestionIndex + 1} of {questions.length}</h2>
                            <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 text-sm font-medium">
                              {questionToShow.marks} marks
                            </span>
                          </div>
                          <div className="space-y-4">
                            <p className="text-base leading-relaxed text-gray-200">{questionToShow.question}</p>
                            <div className="bg-amber-500/10 border-l-4 border-amber-400/50 p-4 rounded-r-lg">
                              <p className="text-sm text-amber-200/90 whitespace-pre-line">
                                {questionToShow.guidance}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Answer Section */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="block text-sm font-medium text-gray-200">Your Answer</label>
                            <div className={`text-xs font-medium ${
                              wordCount >= 150 && wordCount <= 200 ? 'text-green-400' : 'text-gray-400'
                            }`}>
                              {wordCount} words {wordCount >= 150 && wordCount <= 200 && <CheckCircle className="inline h-3 w-3 ml-1" />}
                            </div>
                          </div>
                          <Textarea
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            placeholder="Write your answer here..."
                            className="min-h-[400px] bg-white/5 border-white/10 text-gray-100 focus:border-blue-500/50 focus:ring-blue-500/50 font-sans text-base leading-relaxed resize-none placeholder:text-gray-500"
                          />
                          {timeWarning && (
                            <div className="flex items-center gap-2 text-sm text-amber-400 bg-amber-500/10 p-2.5 rounded-lg">
                              <AlertCircle className="h-4 w-4 flex-shrink-0" />
                              <span>5 minutes have passed - consider submitting your answer soon</span>
                            </div>
                          )}
                        </div>

                        {/* Submit Button */}
                        <div className="space-y-3">
                          <Button 
                            onClick={handleSubmit}
                            disabled={!answer.trim() || isSubmitting}
                            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-4 rounded-lg text-base font-medium shadow-lg shadow-blue-500/20 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                          >
                            {isSubmitting ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                                <span>Submitting...</span>
                              </>
                            ) : (
                              <>
                                <Send className="h-4 w-4" />
                                <span>Submit for Marking</span>
                              </>
                            )}
                          </Button>
                          <p className="text-center text-xs text-gray-400">
                            Your answer will be marked according to the official {params.examBoard.toUpperCase()} mark scheme
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Feedback View */
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 sm:p-6 shadow-lg animate-in fade-in slide-in-from-bottom duration-500">
                      <div className="space-y-8">
                        {/* Mark Overview */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 sm:gap-0">
                          <div>
                            <h2 className="text-2xl font-semibold text-white mb-2">Your Result</h2>
                            <p className="text-blue-100/80">Here&apos;s how your answer performed</p>
                          </div>
                          <div className="flex flex-col items-start sm:items-end">
                            <div className="text-3xl font-bold text-white">
                              {feedback?.mark}/{feedback?.totalMarks}
                            </div>
                            <div className="text-lg font-medium text-green-400">
                              Grade {feedback?.grade}
                            </div>
                          </div>
                        </div>

                        {/* Overall Feedback */}
                        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                          <h3 className="text-sm font-medium text-gray-200 mb-2">Overall Feedback</h3>
                          <p className="text-gray-300 leading-relaxed">{feedback?.overallFeedback}</p>
                        </div>

                        {/* Points Breakdown */}
                        <div className="space-y-4">
                          <h3 className="text-sm font-medium text-gray-200">Points Breakdown</h3>
                          <div className="space-y-3">
                            {feedback?.pointsAwarded.map((point, index) => (
                              <div key={index} className="flex items-center justify-between gap-4 p-3 bg-white/5 rounded-lg">
                                <div className="flex items-start gap-3 flex-1">
                                  <div className="w-5 h-5 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                                    <span className="text-xs font-medium text-blue-400">{index + 1}</span>
                                  </div>
                                  <span className="text-sm text-gray-300">{point.point}</span>
                                </div>
                                <div className="text-sm font-medium text-gray-300">
                                  {point.marks}/{point.maxMarks}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Areas for Improvement */}
                        <div className="space-y-4">
                          <h3 className="text-sm font-medium text-gray-200">Areas for Improvement</h3>
                          <div className="space-y-2">
                            {feedback?.improvements.map((improvement, index) => (
                              <div key={index} className="flex items-start gap-2 text-sm text-gray-400">
                                <Target className="h-3.5 w-3.5 mt-0.5 text-blue-400 flex-shrink-0" />
                                <span>{improvement}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-3 pt-4">
                          <Button
                            onClick={() => router.push('/home')}
                            variant="ghost"
                            className="flex-1 text-gray-300 hover:text-white hover:bg-white/10"
                          >
                            Go Home
                          </Button>
                          <Button
                            onClick={handleNextQuestion}
                            className="flex-[2] bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                            disabled={currentQuestionIndex >= questions.length - 1}
                          >
                            {currentQuestionIndex >= questions.length - 1 ? "All Questions Completed" : "Next Question"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sidebar - Show as bottom sheet on mobile */}
                <div className="lg:space-y-4">
                  <div className="lg:hidden sticky top-[72px] z-40 -mx-4 px-4 py-2 bg-gray-950/80 backdrop-blur-sm border-y border-white/10">
                    <Button
                      variant="ghost"
                      onClick={() => setShowTips(!showTips)}
                      className="w-full flex items-center justify-between text-sm text-gray-300"
                    >
                      <span>Show Help & Progress</span>
                      <ChevronRight className={`h-4 w-4 transition-transform duration-200 ${showTips ? 'rotate-90' : ''}`} />
                    </Button>
                  </div>
                  
                  <div className={`space-y-4 transition-all duration-300 ${showTips ? 'block' : 'hidden lg:block'}`}>
                    {/* Word Count Guide */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
                      <div className="space-y-3">
                        <h3 className="font-medium text-sm flex items-center gap-2 text-gray-200">
                          <Target className="h-4 w-4 text-blue-400" />
                          Answer Progress
                        </h3>
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between text-xs text-gray-400 mb-1.5">
                              <span>Word Count</span>
                              <span className={wordCount >= 150 && wordCount <= 200 ? "text-green-400" : ""}>
                                {wordCount}/150-200
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-300 rounded-full ${
                                  wordCount < 150 ? 'bg-gray-600' :
                                  wordCount > 200 ? 'bg-amber-500' :
                                  'bg-green-500'
                                }`}
                                style={{ width: `${Math.min(100, (wordCount / 200) * 100)}%` }}
                              />
                            </div>
                          </div>
                          
                          <div>
                            <div className="flex justify-between text-xs text-gray-400 mb-1.5">
                              <span>Time Remaining</span>
                              <span className={getTimerColor(timeSpent).replace('bg-', 'text-')}>
                                {formatTime(timeLeft)}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-300 rounded-full ${getTimerBarColor(timeSpent)}`}
                                style={{ width: `${Math.max(0, 100 - (timeSpent / totalTimeAllowed) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Examiner Tips */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden">
                      <button
                        onClick={() => setShowTips(!showTips)}
                        className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                      >
                        <h3 className="font-medium text-sm flex items-center gap-2 text-gray-200">
                          <Lightbulb className="h-4 w-4 text-blue-400" />
                          Examiner Tips
                        </h3>
                        <ChevronRight className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${showTips ? 'rotate-90' : ''}`} />
                      </button>
                      {showTips && (
                        <div className="p-4 pt-0">
                          <ul className="space-y-2">
                            {genericQuestionHelpers.examTips.map((tip, index) => (
                              <li key={index} className="flex items-start gap-2 text-sm text-gray-400">
                                <CheckCircle className="h-3.5 w-3.5 mt-0.5 text-green-400 flex-shrink-0" />
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Areas to Consider */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden">
                      <button
                        onClick={() => setShowAreas(!showAreas)}
                        className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                      >
                        <h3 className="font-medium text-sm flex items-center gap-2 text-gray-200">
                          <Brain className="h-4 w-4 text-blue-400" />
                          Areas to Consider
                        </h3>
                        <ChevronRight className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${showAreas ? 'rotate-90' : ''}`} />
                      </button>
                      {showAreas && (
                        <div className="p-4 pt-0">
                          <ul className="space-y-2">
                            {genericQuestionHelpers.keyPoints.map((point, index) => (
                              <li key={index} className="flex items-start gap-2 text-sm text-gray-400">
                                <div className="w-4 h-4 rounded-full border-2 border-blue-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                                  <span className="text-[10px] font-medium text-blue-400">
                                    {index + 1}
                                  </span>
                                </div>
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Report Question */}
                    <button 
                      className="w-full flex items-center justify-center gap-2 text-xs text-gray-500 hover:text-gray-300 transition-colors"
                      onClick={() => alert('Report functionality coming soon!')}
                    >
                      <Flag className="h-3.5 w-3.5" />
                      Report an issue with this question
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
} 