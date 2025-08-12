
import React from 'react';
import { Brain, BookOpen, Utensils, Bed, LucideProps } from 'lucide-react';
import LifestyleCategory from './LifestyleCategory';

interface CategoryVisuals {
    [key: string]: {
        icon: React.ComponentType<LucideProps>;
        colors: string;
    };
}

const categoryVisuals: CategoryVisuals = {
    "Meditation": { icon: Brain, colors: "from-purple-400 to-indigo-500" },
    "Yoga": { icon: BookOpen, colors: "from-teal-400 to-cyan-500" },
    "Sleep": { icon: Bed, colors: "from-slate-500 to-slate-700" },
    "Nutrition": { icon: Utensils, colors: "from-orange-400 to-amber-500" },
};

const categories = [
    {
        name: "Meditation",
        description: "Find calm, clarity, and focus through guided mindfulness practices.",
    },
    {
        name: "Yoga",
        description: "Improve flexibility, strength, and mind-body connection with gentle poses.",
    },
    {
        name: "Sleep",
        description: "Discover techniques and habits for a more restful and restorative night's sleep.",
    },
    {
        name: "Nutrition",
        description: "Explore tips for mindful eating and nourishing your body for better mental health.",
    },
];

const LifestylePage: React.FC = () => {
    return (
        <div className="space-y-12 animate-fade-in">
            <div className="text-center">
                <h1 className="text-4xl font-bold text-slate-800 dark:text-white">Lifestyle & Wellness</h1>
                <p className="mt-2 text-lg text-slate-600 dark:text-slate-300">
                    Small, daily practices for a healthier mind and body.
                </p>
            </div>
            
            <div className="space-y-16">
                {categories.map((category, index) => (
                    <LifestyleCategory
                        key={category.name}
                        name={category.name}
                        description={category.description}
                        visuals={categoryVisuals[category.name]}
                        animationDelay={index * 150}
                    />
                ))}
            </div>
        </div>
    );
};

export default LifestylePage;