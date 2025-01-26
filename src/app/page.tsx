"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Card, CardContent } from "@/components/ui/card"
import { BookOpen, Brain, Target, Clock, Users, Zap } from "lucide-react"

const testimonials = [
  {
    name: "Jabed Miah",
    stars: 5,
    text: "KyroMark has completely transformed how I study. The AI feedback is incredibly helpful and keeps me motivated.",
    subject: "A-Level Chemistry"
  },
  {
    name: "Junjie Xu", 
    stars: 5,
    text: "As an A Level student, KyroMark has been invaluable for organizing and reviewing complex topics. Highly recommend!",
    subject: "A-Level Mathematics"
  },
  {
    name: "Oliver Chapman",
    stars: 4,
    text: "Great platform that makes studying more engaging. The progress tracking features help me stay on target.",
    subject: "GCSE Physics"
  },
  {
    name: "Kevin Magnussen",
    stars: 5,
    text: "The 24/7 AI support is amazing. It's like having a personal tutor available whenever you need help.",
    subject: "A-Level Biology"
  }
];

export default function Home() {
  const [questions, setQuestions] = useState(152891);
  const [users, setUsers] = useState(12467);
  const [accuracy, setAccuracy] = useState(97.2);

  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
    return () => {
      document.documentElement.style.scrollBehavior = "auto";
    };
  }, []);

  useEffect(() => {
    const questionsInterval = setInterval(() => {
      setQuestions(prev => prev + 1);
    }, 1000);

    const usersInterval = setInterval(() => {
      setUsers(prev => prev + 1);
    }, 3000);

    const accuracyInterval = setInterval(() => {
      setAccuracy(prev => {
        const newValue = prev + 0.1;
        return newValue > 99.9 ? 97.2 : newValue;
      });
    }, 5000);

    return () => {
      clearInterval(questionsInterval);
      clearInterval(usersInterval);
      clearInterval(accuracyInterval);
    };
  }, []);

  return (
    <div className="min-h-screen scroll-smooth">
      <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="container flex h-16 items-center justify-between px-8">
          <div className="flex items-center gap-2 ml-4">
            <Image src="/logo.svg" alt="KyroMark Logo" width={120} height={32} priority />
          </div>
          <div className="flex items-center gap-4 mr-8">
            <a 
              href="/login"
              className="hidden md:inline-flex items-center justify-center rounded-md text-sm font-medium transition-all duration-300 hover:scale-105 hover:-translate-y-1 hover:bg-gray-100 hover:text-gray-900 px-4 py-2"
            >
              Log in
            </a>
            <a
              href="/sign-up" 
              className="hidden md:inline-flex items-center justify-center rounded-md bg-[rgb(59,130,246)] px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:scale-105 hover:-translate-y-1 hover:bg-[rgb(59,130,246)]/90"
            >
              Sign up
            </a>
            <div className="relative md:hidden">
              <button 
                onClick={() => {
                  const menu = document.getElementById('mobile-menu');
                  menu?.classList.toggle('hidden');
                }}
                className="rounded-md p-2 transition-all duration-300 hover:scale-105 hover:-translate-y-1 hover:bg-gray-100"
              >
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  width="24" 
                  height="24" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                >
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
              </button>
              <div id="mobile-menu" className="hidden absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-2">
                <a 
                  href="/login"
                  className="block px-4 py-2 text-sm text-gray-700 transition-all duration-300 hover:scale-105 hover:-translate-y-1 hover:bg-gray-100"
                >
                  Log in
                </a>
                <a
                  href="/sign-up" 
                  className="block px-4 py-2 text-sm text-gray-700 transition-all duration-300 hover:scale-105 hover:-translate-y-1 hover:bg-gray-100"
                >
                  Sign up
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="grid min-h-svh lg:grid-cols-2">
        <div className="flex flex-col gap-4 p-6 md:p-10">
          <div className="flex-1 flex items-center justify-center">
            <div className="max-w-lg">
              <h1 className="text-4xl md:text-6xl font-bold mb-6 relative">
                <span className="absolute animate-[flipOut_6s_linear_infinite]">
                  Revise like it's 2025, not 2010.
                </span>
                <span className="absolute animate-[flipIn_6s_linear_infinite_2s] opacity-0">
                  Study smarter, not harder.
                </span>
                <span className="absolute animate-[flipIn_6s_linear_infinite_4s] opacity-0">
                  Level up your revision game.
                </span>
                <span className="invisible">
                  Placeholder for height
                </span>
              </h1>
              <p className="text-xl text-muted-foreground mb-10">
                Use KyroMark&apos;s state of the art AI model to act as your personal 24/7 examiner and teacher.
              </p>
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{questions.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Questions Asked</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{users.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Active Users</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{accuracy.toFixed(1)}%</div>
                  <div className="text-sm text-muted-foreground">AI Accuracy</div>
                </div>
              </div>
              <div className="flex gap-4">
                <a href="/sign-up" className="bg-[rgb(59,130,246)] text-white px-6 py-3 rounded-md hover:bg-[rgb(59,130,246)]/90 transition-all duration-300 hover:scale-105 hover:-translate-y-1">
                  Start Free Trial
                </a>
                <a href="#features" className="border border-gray-300 px-6 py-3 rounded-md hover:bg-gray-50 transition-all duration-300 hover:scale-105 hover:-translate-y-1">
                  Learn More
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="relative hidden bg-muted lg:block">
          <img
            src="/revising.jpg"
            alt="Student using KyroMark"
            className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
          />
        </div>
      </div>

      <main>
        <section id="features" className="py-32 bg-gray-50">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-16">Why Choose KyroMark?</h2>
            <div className="grid md:grid-cols-3 gap-12 mb-20">
              <Card className="transform hover:scale-105 transition-transform duration-300">
                <CardContent className="pt-8 p-8">
                  <div className="flex flex-col items-center">
                    <div className="bg-primary/10 p-4 rounded-full mb-8">
                      <Brain className="w-12 h-12 text-primary" />
                    </div>
                    <h3 className="text-2xl font-semibold mb-4">AI-Powered Learning</h3>
                    <p className="text-muted-foreground text-center text-lg leading-relaxed">
                      Our advanced AI system provides instant, detailed feedback on your answers, helping you understand where you went wrong and how to improve. With personalized explanations tailored to your learning style.
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card className="transform hover:scale-105 transition-transform duration-300">
                <CardContent className="pt-8 p-8">
                  <div className="flex flex-col items-center">
                    <div className="bg-primary/10 p-4 rounded-full mb-8">
                      <Target className="w-12 h-12 text-primary" />
                    </div>
                    <h3 className="text-2xl font-semibold mb-4">Progress Analytics</h3>
                    <p className="text-muted-foreground text-center text-lg leading-relaxed">
                      Track your improvement with comprehensive analytics. Monitor your performance across subjects, identify weak areas, and receive personalized study recommendations based on your progress data.
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card className="transform hover:scale-105 transition-transform duration-300">
                <CardContent className="pt-8 p-8">
                  <div className="flex flex-col items-center">
                    <div className="bg-primary/10 p-4 rounded-full mb-8">
                      <BookOpen className="w-12 h-12 text-primary" />
                    </div>
                    <h3 className="text-2xl font-semibold mb-4">Extensive Resources</h3>
                    <p className="text-muted-foreground text-center text-lg leading-relaxed">
                      Access thousands of exam-style questions, detailed solutions, and study materials across multiple subjects and exam boards. Updated regularly with new content and past paper questions.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid md:grid-cols-3 gap-12">
              <Card className="transform hover:scale-105 transition-transform duration-300">
                <CardContent className="pt-8 p-8">
                  <div className="flex flex-col items-center">
                    <div className="bg-primary/10 p-4 rounded-full mb-8">
                      <Clock className="w-12 h-12 text-primary" />
                    </div>
                    <h3 className="text-2xl font-semibold mb-4">24/7 Availability</h3>
                    <p className="text-muted-foreground text-center text-lg leading-relaxed">
                      Study whenever suits you best. Our AI tutor is available round-the-clock to provide instant feedback and support, making it perfect for late-night revision sessions.
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card className="transform hover:scale-105 transition-transform duration-300">
                <CardContent className="pt-8 p-8">
                  <div className="flex flex-col items-center">
                    <div className="bg-primary/10 p-4 rounded-full mb-8">
                      <Users className="w-12 h-12 text-primary" />
                    </div>
                    <h3 className="text-2xl font-semibold mb-4">Collaborative Learning</h3>
                    <p className="text-muted-foreground text-center text-lg leading-relaxed">
                      Connect with other students, share study resources, and participate in group discussions. Learn from peers while maintaining your individual study pace.
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card className="transform hover:scale-105 transition-transform duration-300">
                <CardContent className="pt-8 p-8">
                  <div className="flex flex-col items-center">
                    <div className="bg-primary/10 p-4 rounded-full mb-8">
                      <Zap className="w-12 h-12 text-primary" />
                    </div>
                    <h3 className="text-2xl font-semibold mb-4">Smart Study Plans</h3>
                    <p className="text-muted-foreground text-center text-lg leading-relaxed">
                      Get personalized study schedules based on your goals, current level, and available time. Our AI adapts your plan as you progress to maximize efficiency.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="text-center mt-16">
              <a href="/sign-up" className="inline-block bg-[rgb(59,130,246)] px-12 py-4 rounded-md text-white text-lg font-semibold transition-all duration-300 hover:scale-105 hover:-translate-y-1 hover:bg-[rgb(59,130,246)]/90">
                Start Learning Smarter
              </a>
            </div>
          </div>
        </section>

        <section className="py-32 bg-white">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-16">What Our Users Say</h2>
            <div className="relative overflow-hidden">
              <div className="flex gap-8 animate-[scroll_40s_linear_infinite] hover:pause">
                {[...testimonials, ...testimonials].map((testimonial, index) => (
                  <div key={index} className="flex-shrink-0 w-[400px]">
                    <Card className="h-full transform hover:scale-105 transition-transform duration-300">
                      <CardContent className="p-8">
                        <div className="flex justify-center mb-6">
                          {[...Array(testimonial.stars)].map((_, i) => (
                            <svg key={i} className="w-6 h-6 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                        <p className="text-muted-foreground mb-6 text-center text-lg leading-relaxed">{testimonial.text}</p>
                        <div className="text-center">
                          <p className="font-semibold text-lg mb-2">{testimonial.name}</p>
                          <p className="text-sm text-muted-foreground">{testimonial.subject}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
              <style jsx global>{`
                @keyframes scroll {
                  0% {
                    transform: translateX(0);
                  }
                  100% {
                    transform: translateX(calc(-400px * ${testimonials.length} - 2rem * ${testimonials.length}));
                  }
                }
                .hover\:pause:hover {
                  animation-play-state: paused;
                }
              `}</style>
            </div>
          </div>
        </section>

        <section id="pricing" className="py-32">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-6">Simple, Transparent Pricing</h2>
            <p className="text-xl text-muted-foreground text-center mb-16 max-w-3xl mx-auto">
              Choose the plan that best fits your needs. All plans include access to our core features and AI-powered learning tools.
            </p>
            <div className="grid md:grid-cols-3 gap-12 max-w-6xl mx-auto">
              <div className="border rounded-lg p-8 transition-all duration-300 hover:scale-105 hover:-translate-y-2">
                <h3 className="text-2xl font-semibold mb-3">Free Trial</h3>
                <p className="text-4xl font-bold mb-6">£0<span className="text-lg font-normal text-muted-foreground">/month</span></p>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>10 questions per day</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Access to lower tier model</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Community support</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Basic progress tracking</li>
                </ul>
                <a href="/sign-up" className="block text-center bg-gray-100 px-6 py-3 rounded-md hover:bg-gray-200 transition-colors text-lg font-semibold">
                  Start Free Trial
                </a>
              </div>
              <div className="border-2 border-[#2563eb] rounded-lg p-8 relative transition-all duration-300 hover:scale-105 hover:-translate-y-2">
                <div className="absolute -top-4 -right-4 inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#2563eb] rounded-full shadow-lg">Most Popular</div>
                <h3 className="text-2xl font-semibold mb-3">Student</h3>
                <p className="text-4xl font-bold mb-6">£6<span className="text-lg font-normal text-muted-foreground">/month</span></p>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Unlimited questions</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Access to smartest model</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Detailed analytics</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Revision plan generation</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Question bank updates</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Priority support</li>
                </ul>
                <a href="/sign-up" className="block text-center bg-[#2563eb] text-white px-6 py-3 rounded-md hover:bg-[#2563eb]/90 transition-colors text-lg font-semibold">
                  Get Started
                </a>
              </div>
              <div className="border rounded-lg p-8 transition-all duration-300 hover:scale-105 hover:-translate-y-2">
                <h3 className="text-2xl font-semibold mb-3">Institution</h3>
                <p className="text-4xl font-bold mb-6">Contact Us<span className="text-lg font-normal text-muted-foreground"></span></p>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Everything in Student</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Admin dashboard</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Custom branding</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Bulk user management</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Advanced analytics</li>
                  <li className="flex items-center text-lg"><svg className="w-5 h-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>Dedicated support</li>
                </ul>
                <a href="/contact" className="block text-center bg-gray-100 px-6 py-3 rounded-md hover:bg-gray-200 transition-colors text-lg font-semibold">
                  Contact Sales
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="hidden lg:block py-32 bg-gray-50">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-16">Our Journey</h2>
            <div className="max-w-5xl mx-auto relative">
              <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-primary/20"></div>
              
              <div className="relative mb-24">
                <div className="absolute left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-primary rounded-full"></div>
                <div className="ml-[calc(50%+3rem)] pl-12 relative">
                  <h3 className="text-2xl font-bold mb-4">2022</h3>
                  <p className="text-xl text-muted-foreground leading-relaxed">After completing his GCSE exams, founder Shahzain Arshad began work on a platform to help students get instant marking for their exam questions. The initial concept was born from his own experience of needing immediate feedback during revision.</p>
                </div>
              </div>

              <div className="relative mb-24">
                <div className="absolute left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-primary rounded-full"></div>
                <div className="mr-[calc(50%+3rem)] pr-12 text-right relative">
                  <h3 className="text-2xl font-bold mb-4">2023</h3>
                  <p className="text-xl text-muted-foreground leading-relaxed">Project &ldquo;PaperGPT&rdquo; was born, leveraging the new ChatGPT models to provide basic input and output for exam questions. Shahzain began working on a new model for &ldquo;KyroMark&rdquo;, to provide instant marking for exam questions. Early testing showed promising results in accuracy and student engagement.</p>
                </div>
              </div>

              <div className="relative mb-24">
                <div className="absolute left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-primary rounded-full"></div>
                <div className="ml-[calc(50%+3rem)] pl-12 relative">
                  <h3 className="text-2xl font-bold mb-4">2024</h3>
                  <p className="text-xl text-muted-foreground leading-relaxed">KyroMark 1.1 was launched, providing instant marking for exam questions. It was a success within Shahzain&apos;s school and provided huge value to students and teachers alike, with 7 subjects and thousands of questions being answered weekly. The platform&apos;s AI model achieved a remarkable 97% accuracy rate.</p>
                </div>
              </div>

              <div className="relative mb-24">
                <div className="absolute left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-primary rounded-full"></div>
                <div className="mr-[calc(50%+3rem)] pr-12 text-right relative">
                  <h3 className="text-2xl font-bold mb-4">2025</h3>
                  <p className="text-xl text-muted-foreground leading-relaxed">Having been recruited as a software engineer at Barclays Bank aged 18, Shahzain has been working on KyroMark 1.2 with a vast array of brand new features planned for release Q2 2025. The upcoming version promises enhanced AI capabilities, expanded subject coverage, and innovative learning tools.</p>
                </div>
              </div>

            </div>
          </div>
        </section>

        <section id="faqs" className="py-32">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-6">Frequently Asked Questions</h2>
            <p className="text-xl text-muted-foreground text-center mb-16 max-w-3xl mx-auto">
              Got questions? We&apos;ve got answers. If you can&apos;t find what you&apos;re looking for, feel free to contact our support team.
            </p>
            <div className="max-w-4xl mx-auto">
              <Accordion type="single" collapsible className="space-y-4">
                <AccordionItem value="item-1" className="border rounded-lg p-2">
                  <AccordionTrigger className="text-xl font-semibold px-4">How does KyroMark work?</AccordionTrigger>
                  <AccordionContent className="text-lg px-4 pb-4 text-muted-foreground">
                    KyroMark is an AI-powered exam marking platform that provides instant feedback on your exam answers. Simply input your answer to a question and our advanced AI model will mark it according to exam board criteria, providing detailed feedback and suggestions for improvement. The system learns from millions of real exam responses to ensure accuracy and relevance.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2" className="border rounded-lg p-2">
                  <AccordionTrigger className="text-xl font-semibold px-4">Which subjects does KyroMark support?</AccordionTrigger>
                  <AccordionContent className="text-lg px-4 pb-4 text-muted-foreground">
                    KyroMark currently supports 7 core subjects with thousands of exam questions. Our coverage includes Mathematics, Sciences (Biology, Chemistry, Physics), English, and more. We&apos;re continuously expanding our question bank and subject offerings to provide comprehensive coverage across the curriculum, with new subjects added regularly based on user demand.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3" className="border rounded-lg p-2">
                  <AccordionTrigger className="text-xl font-semibold px-4">How accurate is KyroMark&apos;s marking?</AccordionTrigger>
                  <AccordionContent className="text-lg px-4 pb-4 text-muted-foreground">
                    Our AI marking system maintains a remarkable 97%+ accuracy rate when compared to human examiners. We constantly train and refine our model using real exam responses and examiner feedback to ensure high-quality, consistent marking. Each answer is analyzed using sophisticated algorithms that understand context, terminology, and exam board requirements.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-4" className="border rounded-lg p-2">
                  <AccordionTrigger className="text-xl font-semibold px-4">Can I try KyroMark for free?</AccordionTrigger>
                  <AccordionContent className="text-lg px-4 pb-4 text-muted-foreground">
                    Yes! We offer a free tier that gives you access to our basic marking features. You can upgrade to our premium plans anytime to access advanced features, additional subjects, and detailed performance analytics.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-5" className="border rounded-lg p-2">
                  <AccordionTrigger className="text-xl font-semibold px-4">Is my data secure?</AccordionTrigger>
                  <AccordionContent className="text-lg px-4 pb-4 text-muted-foreground">
                    We take data security seriously. All your answers, feedback, and personal information are encrypted and stored securely on our servers. We comply with all relevant data protection regulations to ensure your privacy.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-6" className="border rounded-lg p-2">
                  <AccordionTrigger className="text-xl font-semibold px-4">Can teachers use KyroMark?</AccordionTrigger>
                  <AccordionContent className="text-lg px-4 pb-4 text-muted-foreground">
                    Absolutely! KyroMark is designed to support both students and teachers. Teachers can use our platform to assign questions, track student progress, and identify areas where students need additional support. This saves valuable time on marking while providing consistent, detailed feedback.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </section>

        <section className="py-16 bg-blue-50">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold mb-6">Ready to Transform Your Study Experience?</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of students who are already studying smarter with KyroMark.
            </p>
            <a href="/sign-up" className="inline-block bg-[rgb(59,130,246)] text-white px-8 py-3 rounded-md hover:bg-[rgb(59,130,246)]/90 transition-all duration-300 hover:scale-105 hover:-translate-y-1">
              Get Started For Free
            </a>
          </div>
        </section>
      </main>

      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <Image src="/whitelogo.svg" alt="KyroMark Logo" width={120} height={32} className="mb-4" />
              <p className="text-sm text-gray-400">Making studying more effective and enjoyable.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2">
                <li><a href="#features" className="text-sm text-gray-400 hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="text-sm text-gray-400 hover:text-white transition-colors">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2">
                <li><a href="#about" className="text-sm text-gray-400 hover:text-white transition-colors">About</a></li>
                <li><a href="#contact" className="text-sm text-gray-400 hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2">
                <li><a href="/privacy" className="text-sm text-gray-400 hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="/terms" className="text-sm text-gray-400 hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
