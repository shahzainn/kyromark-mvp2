"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  BookOpen, 
  GraduationCap, 
  School,
  History,
  BarChart3,
  Target,
  Star,
  TrendingUp,
  Clock,
  CheckCircle,
  LogOut,
  Menu,
  ArrowDown
} from "lucide-react";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { useIsMobile } from "@/hooks/use-mobile";

// Define types
type SubjectOffering = {
  id: number;
  level: string;
  subject: string;
  topic: string;
};

type Subject = {
  id: string;
  name: string;
  icon: string;
};

export default function HomePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [level, setLevel] = useState("");
  const [examBoard, setExamBoard] = useState("");
  const [subject, setSubject] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [allSubjectOfferings, setAllSubjectOfferings] = useState<SubjectOffering[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const isMobile = useIsMobile();
  const startButtonRef = useRef<HTMLDivElement>(null);

  // Fetch all subject offerings on component mount
  useEffect(() => {
    async function fetchAllSubjectOfferings() {
      try {
        const { data, error } = await supabase
          .from('subject_offering')
          .select('*')
          .order('id');

        if (error) {
          throw error;
        }

        setAllSubjectOfferings(data);
      } catch (error: any) {
        console.error('Error fetching subject offerings:', error);
        toast({
          title: "Error Loading Subjects",
          description: "Failed to load subjects. Please try again later.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }

    fetchAllSubjectOfferings();
  }, [toast]);

  // Filter subjects based on selected level and exam board
  useEffect(() => {
    if (!level || !examBoard) {
      setSubjects([]);
      return;
    }

    const combinedLevel = `${examBoard.toUpperCase()} ${level.toLowerCase() === 'alevel' ? 'A Level' : level.toUpperCase()}`;
    
    const availableSubjects = [...new Set(
      allSubjectOfferings
        .filter(offering => offering.level === combinedLevel)
        .map(offering => offering.subject)
    )];

    const formattedSubjects = availableSubjects.map(subjectName => {
      const safeId = subjectName
        .toLowerCase()
        .replace(/\\s+/g, '-')
        .replace(/[^a-z0-9-]+/g, '')
        .replace(/-+/g, '-');

      return {
        id: safeId,
        name: subjectName,
        icon: getSubjectIcon(subjectName)
      };
    });

    setSubjects(formattedSubjects);
  }, [level, examBoard, allSubjectOfferings]);

  // Show scroll button when subject is selected on mobile
  useEffect(() => {
    if (isMobile && subject) {
      setShowScrollButton(true);
    } else {
      setShowScrollButton(false);
    }
  }, [subject, isMobile]);

  const scrollToStartButton = () => {
    startButtonRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getSubjectIcon = (subjectName: string): string => {
    const iconMap: { [key: string]: string } = {
      'Computer Science': '💻',
      'Economics': '📊',
      'Physics': '⚡',
      'Mathematics': '📐',
      'Chemistry': '🧪',
      'Biology': '🧬',
      'English': '📚',
      'Geography': '🌍',
      'History': '📜'
    };
    return iconMap[subjectName] || '📚';
  };

  const handleStartStudying = () => {
    if (level && examBoard && subject) {
      const subjectSlug = subjects.find(s => s.id === subject)?.id;
      if (subjectSlug) {
         router.push(`/questions/${level}/${examBoard}/${subjectSlug}`);
      } else {
        console.error("Selected subject ID not found in subjects array");
        toast({
          title: "Error",
          description: "Could not start session. Invalid subject selected.",
          variant: "destructive",
        });
      }
    }
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Error logging out:', error);
      toast({
        title: "Logout Failed",
        description: error.message || "Could not log out. Please try again.",
        variant: "destructive",
      });
    } else {
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-blue-950">
      <Toaster />
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0.7))] opacity-20" />
      
      <main className="relative container mx-auto px-4 py-4 sm:py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 sm:mb-12">
          <Image
            src="/whitelogo.svg"
            alt="KyroMark Logo"
            width={130}
            height={35}
            priority
            className="h-[30px] sm:h-[35px] w-auto"
          />
          
          {/* Desktop Navigation */}
          <div className="hidden sm:flex items-center gap-3">
            <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-white/10">
              <BarChart3 className="h-4 w-4 mr-2" />
              Progress
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-gray-300 hover:text-white hover:bg-white/10"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Log Out
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <Button 
            variant="ghost" 
            size="sm" 
            className="sm:hidden text-gray-300"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="sm:hidden mb-6 bg-white/5 rounded-lg p-2 backdrop-blur-sm">
            <Button variant="ghost" size="sm" className="w-full justify-start text-gray-300 hover:text-white hover:bg-white/10 mb-2">
              <BarChart3 className="h-4 w-4 mr-2" />
              Progress
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="w-full justify-start text-gray-300 hover:text-white hover:bg-white/10"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Log Out
            </Button>
          </div>
        )}

        {/* Floating scroll button for mobile */}
        {showScrollButton && (
          <button
            onClick={scrollToStartButton}
            className="fixed bottom-6 right-6 z-50 bg-blue-500 text-white p-4 rounded-full shadow-lg animate-bounce sm:hidden"
            aria-label="Scroll to start button"
          >
            <ArrowDown className="h-6 w-6" />
          </button>
        )}

        <div className="grid lg:grid-cols-[1fr,420px] gap-8 lg:gap-16 items-start">
          {/* Left Column - Subject Selection */}
          <div className="space-y-8 sm:space-y-12">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold mb-3 bg-gradient-to-r from-white via-blue-100 to-blue-200 bg-clip-text text-transparent">
                Ready to Excel?
              </h1>
              <p className="text-sm sm:text-base text-blue-100/80">Configure your session and choose a subject to begin practicing.</p>
            </div>

            {/* Configuration First */}
            <div className="space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-left duration-500">
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-1.5 rounded-lg bg-blue-500/10">
                    <GraduationCap className="h-4 w-4 text-blue-400" />
                  </div>
                  <label className="text-sm font-medium text-blue-100">Level</label>
                </div>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white hover:border-blue-500/30 transition-colors">
                    <SelectValue placeholder="Select your level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gcse">GCSE</SelectItem>
                    <SelectItem value="alevel">A Level</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-1.5 rounded-lg bg-blue-500/10">
                    <School className="h-4 w-4 text-blue-400" />
                  </div>
                  <label className="text-sm font-medium text-blue-100">Exam Board</label>
                </div>
                <Select value={examBoard} onValueChange={setExamBoard}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white hover:border-blue-500/30 transition-colors">
                    <SelectValue placeholder="Select your exam board" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="edexcel">Edexcel</SelectItem>
                    <SelectItem value="aqa">AQA</SelectItem>
                    <SelectItem value="ocr">OCR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Subject Grid */}
            {level && examBoard && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-700">
                <h2 className="text-lg font-medium text-white">Choose Your Subject</h2>
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent" />
                  </div>
                ) : subjects.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    {subjects.map((subj) => (
                      <button
                        key={subj.id}
                        onClick={() => setSubject(subj.id)}
                        className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 p-4 sm:p-6 hover:from-blue-900 hover:to-blue-950 transition-all duration-300 border border-white/5 hover:border-blue-500/30 hover:scale-[1.02] ${
                          subject === subj.id
                            ? "ring-2 ring-blue-500 from-blue-900 to-blue-950 scale-[1.02]"
                            : ""
                        }`}
                      >
                        <div className="relative z-10">
                          <div className="text-3xl sm:text-4xl mb-3 sm:mb-4 transform transition-transform duration-300 group-hover:scale-110">{subj.icon}</div>
                          <h3 className="text-base sm:text-lg font-medium text-white mb-1">{subj.name}</h3>
                          <p className="text-xs sm:text-sm text-blue-200/60">AI-Powered Practice</p>
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-400">No subjects available for the selected level and exam board.</p>
                  </div>
                )}
              </div>
            )}

            {/* Quick Stats - Desktop and Mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-in fade-in slide-in-from-bottom duration-1000">
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 transition-all duration-300 hover:border-blue-500/30 hover:bg-white/[0.075]">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-500/10">
                    <CheckCircle className="h-5 w-5 text-green-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white tabular-nums">24</div>
                    <div className="text-sm text-blue-100/60">Questions</div>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 transition-all duration-300 hover:border-blue-500/30 hover:bg-white/[0.075]">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-500/10">
                    <Clock className="h-5 w-5 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white tabular-nums">2.5h</div>
                    <div className="text-sm text-blue-100/60">Study Time</div>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 transition-all duration-300 hover:border-blue-500/30 hover:bg-white/[0.075]">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-500/10">
                    <Target className="h-5 w-5 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white tabular-nums">85%</div>
                    <div className="text-sm text-blue-100/60">Avg. Score</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Start Button */}
          {subject && (
            <div ref={startButtonRef} className="lg:sticky lg:top-8 animate-in fade-in slide-in-from-right duration-700">
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 transition-all duration-300 hover:border-blue-500/30 hover:bg-white/[0.075]">
                <div className="p-6 sm:p-8">
                  <h2 className="text-xl font-semibold mb-6 sm:mb-8 text-white">Ready to Begin?</h2>
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-gray-300">
                        <CheckCircle className="h-4 w-4 text-green-400" />
                        <span>Level: {level.toUpperCase()}</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-300">
                        <CheckCircle className="h-4 w-4 text-green-400" />
                        <span>Board: {examBoard.toUpperCase()}</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-300">
                        <CheckCircle className="h-4 w-4 text-green-400" />
                        <span>Subject: {subjects.find(s => s.id === subject)?.name || 'Unknown'}</span>
                      </div>
                    </div>

                    <Button 
                      onClick={handleStartStudying}
                      className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-4 sm:py-6 rounded-xl text-base font-medium shadow-lg shadow-blue-500/20 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30"
                    >
                      Begin Practice Session
                    </Button>

                    <p className="text-center text-xs sm:text-sm text-blue-200/60">
                      Powered by advanced AI marking technology
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}