
import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { 
  LayoutDashboard, Timer, BarChart3, Users, CheckCircle, 
  ArrowRight, Globe, Moon, Sun, ShieldCheck, Zap 
} from 'lucide-react';

export const Landing = () => {
  const { theme, toggleTheme, language, toggleLanguage, translations: t } = useApp();
  const isRtl = language === 'ar';

  const features = [
    {
      icon: <LayoutDashboard size={32} className="text-primary-600" />,
      title: language === 'en' ? "Project Management" : "إدارة المشاريع",
      desc: language === 'en' 
        ? "Organize tasks, set deadlines, and track progress with our intuitive Kanban-style project views." 
        : "نظم المهام، حدد المواعيد النهائية، وتابع التقدم من خلال واجهات إدارة المشاريع السهلة."
    },
    {
      icon: <Timer size={32} className="text-primary-600" />,
      title: language === 'en' ? "Pomodoro Focus" : "تركيز بومودورو",
      desc: language === 'en'
        ? "Boost productivity using the built-in Pomodoro timer. Focus on tasks without distractions."
        : "عزز إنتاجيتك باستخدام مؤقت بومودورو المدمج. ركز على مهامك دون تشتت."
    },
    {
      icon: <Users size={32} className="text-primary-600" />,
      title: language === 'en' ? "Client CRM" : "إدارة العملاء",
      desc: language === 'en'
        ? "Keep track of client details, associate projects, and manage communications in one place."
        : "تابع تفاصيل العملاء، اربط المشاريع بهم، وأدر التواصل في مكان واحد."
    },
    {
      icon: <BarChart3 size={32} className="text-primary-600" />,
      title: language === 'en' ? "Analytics & Insights" : "تحليلات ورؤى",
      desc: language === 'en'
        ? "Visualize your productivity with detailed charts. See where your time goes."
        : "تخيل إنتاجيتك من خلال رسوم بيانية مفصلة. اعرف أين يذهب وقتك."
    }
  ];

  const steps = [
    {
      num: "01",
      title: language === 'en' ? "Create Account" : "إنشاء حساب",
      desc: language === 'en' ? "Register in seconds and verify your email to get started." : "سجل في ثوانٍ وقم بتأكيد بريدك الإلكتروني للبدء."
    },
    {
      num: "02",
      title: language === 'en' ? "Add Projects" : "إضافة مشاريع",
      desc: language === 'en' ? "Define your projects and break them down into actionable tasks." : "عرف مشاريعك وقسمها إلى مهام قابلة للتنفيذ."
    },
    {
      num: "03",
      title: language === 'en' ? "Track & Focus" : "تتبع وركز",
      desc: language === 'en' ? "Use the calendar and timer to execute tasks efficiently." : "استخدم التقويم والمؤقت لتنفيذ المهام بكفاءة."
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                N
              </div>
              <span className="font-bold text-xl tracking-tight text-primary-600">Nizam</span>
            </div>
            
            <div className="flex items-center gap-4">
              <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
              </button>
              <button onClick={toggleLanguage} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors flex items-center gap-1">
                <Globe size={20} />
                <span className="text-xs font-bold">{language.toUpperCase()}</span>
              </button>
              <Link to="/login" className="hidden md:block px-4 py-2 text-primary-600 font-medium hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors">
                {language === 'en' ? "Log In" : "دخول"}
              </Link>
              <Link to="/login" className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-transform active:scale-95 shadow-lg shadow-primary-600/20">
                {language === 'en' ? "Get Started" : "ابدأ الآن"}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-medium mb-8">
            <Zap size={16} fill="currentColor" />
            {language === 'en' ? "Productivity Redefined" : "إعادة تعريف الإنتاجية"}
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8">
            {language === 'en' ? "Master Your Workflow with " : "تحكم في سير عملك مع "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-orange-500">
              Nizam
            </span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-xl text-gray-600 dark:text-gray-300 mb-10 leading-relaxed">
            {language === 'en' 
              ? "The all-in-one productivity suite designed for freelancers, managers, and go-getters. Manage projects, track clients, and analyze your performance."
              : "مجموعة الإنتاجية الشاملة المصممة للمستقلين والمديرين والمنجزين. أدر المشاريع، تابع العملاء، وحلل أداءك."}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/login" className="w-full sm:w-auto px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold text-lg transition-all shadow-xl shadow-primary-600/30 flex items-center justify-center gap-2">
              {language === 'en' ? "Start for Free" : "ابدأ مجاناً"}
              <ArrowRight size={20} className={isRtl ? "rotate-180" : ""} />
            </Link>
          </div>
        </div>
        
        {/* Background blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full overflow-hidden -z-10 opacity-30 dark:opacity-10 pointer-events-none">
          <div className="absolute top-10 left-10 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
          <div className="absolute top-10 right-10 w-72 h-72 bg-orange-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-10 left-1/2 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {language === 'en' ? "Everything You Need" : "كل ما تحتاجه"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              {language === 'en' 
                ? "Powerful tools integrated into a single seamless interface."
                : "أدوات قوية مدمجة في واجهة واحدة سلسة."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 hover:border-primary-200 dark:hover:border-primary-800 transition-all hover:-translate-y-1">
                <div className="mb-4 p-3 bg-white dark:bg-gray-800 rounded-xl inline-block shadow-sm">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {language === 'en' ? "How It Works" : "كيف يعمل النظام"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {steps.map((step, idx) => (
              <div key={idx} className="relative text-center">
                <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary-500 to-orange-600 text-white rounded-2xl flex items-center justify-center text-2xl font-bold shadow-lg shadow-primary-500/30 mb-6 transform rotate-3 hover:rotate-6 transition-transform">
                  {step.num}
                </div>
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{step.desc}</p>
                
                {/* Connector Line (Desktop) */}
                {idx !== steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-gray-200 dark:bg-gray-700 -z-10"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust/Security */}
      <section className="py-20 bg-gray-900 text-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <ShieldCheck size={48} className="mx-auto text-primary-500 mb-6" />
          <h2 className="text-3xl font-bold mb-6">
            {language === 'en' ? "Secure & Reliable" : "آمن وموثوق"}
          </h2>
          <p className="text-lg text-gray-300 mb-8">
            {language === 'en' 
              ? "Your data is stored securely using Google Firebase infrastructure. We prioritize your privacy and data integrity."
              : "يتم تخزين بياناتك بشكل آمن باستخدام بنية Google Firebase التحتية. نحن نعطي الأولوية لخصوصيتك وسلامة بياناتك."}
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm font-medium text-gray-400">
            <span className="px-3 py-1 bg-gray-800 rounded-full">Encrypted Data</span>
            <span className="px-3 py-1 bg-gray-800 rounded-full">99.9% Uptime</span>
            <span className="px-3 py-1 bg-gray-800 rounded-full">24/7 Access</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
             <div className="w-6 h-6 bg-primary-600 rounded flex items-center justify-center text-white font-bold text-xs">N</div>
             <span className="font-bold text-lg text-gray-900 dark:text-white">Nizam</span>
          </div>
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} Nizam Productivity. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
