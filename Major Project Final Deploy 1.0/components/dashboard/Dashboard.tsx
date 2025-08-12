import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { FileText, Stethoscope, Bot, ArrowRight, BookOpen } from 'lucide-react';
import ChatPopup from '../chatbot/ChatPopup';

const FeatureCard: React.FC<{ to?: string; onClick?: () => void; icon: React.ReactNode; title: string; description: string; style?: React.CSSProperties }> = ({ to, onClick, icon, title, description, style }) => {
    const content = (
        <div style={style} className="group block p-6 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full animate-fade-in-up">
            <div className="flex items-center space-x-4">
            <div className="p-3 bg-teal-100 dark:bg-teal-900/50 rounded-lg text-teal-600 dark:text-teal-300">
                {icon}
            </div>
            <div>
                <p className="text-lg font-semibold text-slate-800 dark:text-white">{title}</p>
                <p className="text-slate-500 dark:text-slate-400">{description}</p>
            </div>
            <div className="ml-auto text-slate-400 group-hover:text-teal-500 transition-colors">
                <ArrowRight size={24} />
            </div>
            </div>
        </div>
    );

    if (to) {
        return <Link to={to}>{content}</Link>;
    }
    return <button onClick={onClick} className="w-full text-left">{content}</button>
};


const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showChatPopup, setShowChatPopup] = useState(true);
  const [hasPreviousReport, setHasPreviousReport] = useState(false);

  useEffect(() => {
    if (user) {
      const savedReport = localStorage.getItem(`mindwell-report-${user.id}`);
      if (savedReport) {
        setHasPreviousReport(true);
      }
    }
  }, [user]);

  const handleViewReport = () => {
    navigate('/report');
  }
  
  const features = [
    { to: "/questionnaire", icon: <FileText size={32} />, title: "New Wellness Assessment", description: "Get a new personalized wellness report." },
    ...(hasPreviousReport ? [{ onClick: handleViewReport, icon: <BookOpen size={32} />, title: "View Last Report", description: "Revisit your most recent insights." }] : []),
    { to: "/doctors", icon: <Stethoscope size={32} />, title: "Find a Professional", description: "Locate doctors in your area." },
    { to: "/chat", icon: <Bot size={32} />, title: "Chat with RIPEX", description: "Talk to our supportive AI chatbot." }
  ];


  return (
    <div className="space-y-8">
      <div className="p-8 bg-teal-600/90 dark:bg-teal-500/90 text-white rounded-xl shadow-lg animate-fade-in">
        <h1 className="text-3xl md:text-4xl font-bold">Welcome back, {user?.email.split('@')[0]}!</h1>
        <p className="mt-2 text-lg text-teal-100">Your journey to wellness continues here. What would you like to do today?</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {features.map((feature, index) => (
            <FeatureCard 
                key={feature.title}
                to={feature.to}
                onClick={feature.onClick}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                style={{ animationDelay: `${index * 100}ms`}}
            />
        ))}
      </div>

      {showChatPopup && <ChatPopup onClose={() => setShowChatPopup(false)} />}
    </div>
  );
};

export default Dashboard;