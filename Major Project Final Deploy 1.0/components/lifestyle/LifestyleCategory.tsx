
import React, { useState, useEffect } from 'react';
import type { LucideProps } from 'lucide-react';
import { generateLifestyleContent } from '../../services/geminiService';
import { LifestyleContent } from '../../types';
import Spinner from '../ui/Spinner';
import { Sparkles, ArrowRight } from 'lucide-react';

interface LifestyleCategoryProps {
    name: string;
    description: string;
    visuals: {
        icon: React.ComponentType<LucideProps>;
        colors: string;
    };
    animationDelay: number;
}

const ContentCard: React.FC<{ item: LifestyleContent; style: React.CSSProperties }> = ({ item, style }) => (
    <div style={style} className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-md rounded-xl p-5 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col animate-fade-in-up">
        <h4 className="font-bold text-teal-600 dark:text-teal-400 flex items-center gap-2">
            <Sparkles size={18} /> {item.title}
        </h4>
        <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm flex-grow">{item.content}</p>
        <a 
            href={`https://www.google.com/search?q=${encodeURIComponent(item.knowMoreQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-teal-600 dark:text-teal-400 hover:text-teal-500 mt-4 inline-flex items-center gap-1 group"
        >
            Know More
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
        </a>
    </div>
);

const LifestyleCategory: React.FC<LifestyleCategoryProps> = ({ name, description, visuals, animationDelay }) => {
    const [content, setContent] = useState<LifestyleContent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const { icon: Icon, colors } = visuals;

    useEffect(() => {
        const fetchContent = async () => {
            try {
                setError('');
                setIsLoading(true);
                const fetchedContent = await generateLifestyleContent(name);
                setContent(fetchedContent);
            } catch (e) {
                setError((e as Error).message);
            } finally {
                setIsLoading(false);
            }
        };
        fetchContent();
    }, [name]);

    return (
        <section className="animate-fade-in-up" style={{ animationDelay: `${animationDelay}ms`}}>
            <div className="flex flex-col md:flex-row items-center gap-8 mb-6 p-6 bg-slate-100/50 dark:bg-slate-800/50 rounded-2xl">
                <div className="relative flex-shrink-0 w-40 h-40 flex items-center justify-center animate-fade-in">
                    <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${colors} opacity-20 blur-xl`}></div>
                    <div className={`absolute inset-4 rounded-full bg-gradient-to-br ${colors} animate-pulse`}></div>
                    <div className="relative z-10 w-32 h-32 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm flex items-center justify-center shadow-2xl">
                        <Icon size={64} strokeWidth={1.5} className="text-slate-800 dark:text-white" />
                    </div>
                </div>
                <div className="text-center md:text-left animate-fade-in" style={{animationDelay: '150ms'}}>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white">{name}</h2>
                    <p className="mt-1 max-w-2xl text-slate-600 dark:text-slate-300">{description}</p>
                </div>
            </div>

            <div className="mt-6">
                {isLoading && (
                    <div className="flex justify-center items-center p-8">
                        <Spinner size="md" />
                    </div>
                )}
                {error && (
                    <div className="text-center text-red-500 bg-red-100 dark:bg-red-900/20 p-4 rounded-lg">
                        {error}
                    </div>
                )}
                {!isLoading && !error && content.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {content.map((item, index) => (
                             <ContentCard 
                                key={index} 
                                item={item} 
                                style={{ animationDelay: `${index * 100}ms`}}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default LifestyleCategory;