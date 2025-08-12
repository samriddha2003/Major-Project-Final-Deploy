import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { analyzeAnswers } from '../../services/geminiService';
import { Answer, ReportData } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../ui/Spinner';
import Button from '../ui/Button';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Download, BrainCircuit, Lightbulb, ShieldCheck, Heart, AlertTriangle, User as UserIcon, Calendar, Mail } from 'lucide-react';
import RadarChart from '../ui/RadarChart';

const Report: React.FC = () => {
  const [report, setReport] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const reportContentRef = useRef<HTMLDivElement>(null);
  
  const answers: Answer[] | undefined = location.state?.answers;

  useEffect(() => {
    const loadReport = async () => {
      if (!user) {
        navigate('/login');
        return;
      }
      
      const reportKey = `mindwell-report-${user.id}`;

      try {
        setError('');
        setIsLoading(true);

        if (answers && answers.length > 0) {
          // Generate a new report
          const analysis = await analyzeAnswers(answers, user);
          setReport(analysis);
          localStorage.setItem(reportKey, JSON.stringify(analysis));
        } else {
          // Try to load a saved report
          const savedReport = localStorage.getItem(reportKey);
          if (savedReport) {
            setReport(JSON.parse(savedReport));
          } else {
            // No answers and no saved report, go back
            navigate('/dashboard');
            return;
          }
        }
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setIsLoading(false);
      }
    };
    loadReport();
  }, [answers, navigate, user]);

  const handleDownloadPdf = async () => {
    const reportElement = reportContentRef.current;
    if (!reportElement) return;
    setIsDownloading(true);
    try {
        const canvas = await html2canvas(reportElement, {
            scale: 2, 
            useCORS: true,
            backgroundColor: '#ffffff', // Explicitly set background to white for PDF
            onclone: (document) => {
              const content = document.getElementById('pdf-content');
              if (content) {
                  // Ensure text is visible on white background
                  content.querySelectorAll('.dark\\:text-white').forEach(el => el.classList.remove('dark:text-white'));
                  content.querySelectorAll('.dark\\:text-slate-300').forEach(el => el.classList.remove('dark:text-slate-300'));
                  content.querySelectorAll('.dark\\:text-slate-400').forEach(el => el.classList.remove('dark:text-slate-400'));
                  content.querySelectorAll('.dark\\:text-teal-400').forEach(el => el.classList.remove('dark:text-teal-400'));
              }
            }
        });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = imgWidth / imgHeight;
        const imgPdfHeight = (pdfWidth / ratio);
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgPdfHeight);
        pdf.save(`MindWell_Report_${user?.email}.pdf`);
    } catch(e) {
        console.error("Error generating PDF", e);
        setError("Sorry, there was an issue creating your PDF.");
    } finally {
        setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Spinner size="lg" />
        <p className="mt-4 text-slate-600 dark:text-white flex items-center gap-2"><BrainCircuit size={20}/> Analyzing your responses...</p>
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-500 bg-red-100 dark:bg-red-900/20 p-4 rounded-lg">{error}</div>;
  }
  
  if (!report) return null;
  
  const renderListItem = (text: string, index: number) => (
    <li key={index} className="flex items-start gap-3 animate-fade-in-up" style={{animationDelay: `${index * 50}ms`}}>
        <div className="w-1.5 h-1.5 bg-teal-500 rounded-full mt-2 flex-shrink-0"></div>
        <span>{text}</span>
    </li>
  );

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
        <div id="pdf-content" ref={reportContentRef} className="p-6 sm:p-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-2xl rounded-2xl text-slate-800">
            <header className="border-b-2 border-slate-200 dark:border-slate-700 pb-4 mb-6 text-center">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Personal Wellness Report</h1>
                <p className="text-slate-500 dark:text-slate-400">Generated by MindWell AI on {new Date().toLocaleDateString()}</p>
            </header>

            <section className="mb-8 p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
                <h2 className="text-xl font-semibold dark:text-white mb-3">Patient Information</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2"><Mail size={16}/><span className="truncate">{report.patientInfo.email}</span></div>
                    <div className="flex items-center gap-2"><UserIcon size={16}/><span>{report.patientInfo.gender}</span></div>
                    <div className="flex items-center gap-2"><Calendar size={16}/><span>{report.patientInfo.age} years old</span></div>
                </div>
            </section>
            
            <div className="grid md:grid-cols-5 gap-8">
              <div className="md:col-span-3 space-y-6">
                <section>
                    <h2 className="text-xl font-semibold flex items-center gap-2 text-teal-600 dark:text-teal-400 mb-3"><Heart size={22} /> Overall Summary</h2>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{report.summary}</p>
                </section>
                <section>
                    <h2 className="text-xl font-semibold flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-3"><Lightbulb size={22} /> Actionable Suggestions</h2>
                    <ul className="space-y-2 text-slate-600 dark:text-slate-300">{report.suggestions.map(renderListItem)}</ul>
                </section>
              </div>

              <div className="md:col-span-2 space-y-6">
                <section>
                    <h2 className="text-xl font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200 mb-3"><BrainCircuit size={22} /> Mood Analysis</h2>
                    <div className="h-64 flex items-center justify-center">
                      {report.moodAnalysis && <RadarChart size={220} data={report.moodAnalysis} />}
                    </div>
                </section>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mt-8">
                <section>
                    <h2 className="text-xl font-semibold flex items-center gap-2 text-amber-600 dark:text-amber-400 mb-3"><AlertTriangle size={22} /> Potential Areas of Concern</h2>
                    <ul className="space-y-2 text-slate-600 dark:text-slate-300">{report.concerns.map(renderListItem)}</ul>
                </section>
                <section>
                    <h2 className="text-xl font-semibold flex items-center gap-2 text-green-600 dark:text-green-400 mb-3"><ShieldCheck size={22} /> Potential Strengths</h2>
                    <ul className="space-y-2 text-slate-600 dark:text-slate-300">{report.strengths.map(renderListItem)}</ul>
                </section>
            </div>
            
            <footer className="mt-10 pt-4 border-t-2 border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-red-600 dark:text-red-400">Important Disclaimer</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{report.disclaimer}</p>
            </footer>
        </div>
        <div className="mt-8 text-center">
            <Button onClick={handleDownloadPdf} isLoading={isDownloading}>
                <Download size={20} className="mr-2" />
                Download Report as PDF
            </Button>
        </div>
    </div>
  );
};

export default Report;