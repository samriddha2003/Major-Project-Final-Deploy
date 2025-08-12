import { GoogleGenAI, Type, Chat } from "@google/genai";
import { Answer, Question, Doctor, ReportData, Fact, Helpline, User, LifestyleContent } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const model = 'gemini-2.5-flash';

const questionSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            id: { type: Type.INTEGER, description: "A unique ID for the question, starting from 1." },
            questionText: { type: Type.STRING, description: "The mental health-related question." },
            type: { type: Type.STRING, enum: ['MCQ', 'RATING', 'SLIDER'], description: "The type of question." },
            options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "An array of 4 options if type is MCQ." },
            min: { type: Type.INTEGER, description: "Minimum value for RATING or SLIDER, e.g., 1." },
            max: { type: Type.INTEGER, description: "Maximum value for RATING or SLIDER, e.g., 5 or 10." },
            minLabel: { type: Type.STRING, description: "Label for the minimum value, e.g., 'Not at all'." },
            maxLabel: { type: Type.STRING, description: "Label for the maximum value, e.g., 'Extremely'." },
        },
        required: ['id', 'questionText', 'type']
    }
};

export const generateQuestions = async (): Promise<Question[]> => {
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: "Generate exactly 15 diverse mental health screening questions. Include a mix of MCQ (with 4 options), RATING (from 1 to 5), and SLIDER (from 1 to 10) types. The questions should cover topics like anxiety, depression, stress, and well-being. Ensure the JSON output adheres to the provided schema.",
            config: {
                responseMimeType: "application/json",
                responseSchema: questionSchema,
                temperature: 1.0, 
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as Question[];
    } catch (error) {
        console.error("Error generating questions:", error);
        throw new Error("Failed to generate questions from AI. Please try again.");
    }
};

const reportSchema = {
    type: Type.OBJECT,
    properties: {
        patientInfo: {
            type: Type.OBJECT,
            properties: {
                email: { type: Type.STRING },
                age: { type: Type.INTEGER },
                gender: { type: Type.STRING },
            },
            required: ['email', 'age', 'gender'],
            description: "User's demographic information."
        },
        summary: { type: Type.STRING, description: "A brief, empathetic overview of the user's responses." },
        moodAnalysis: {
            type: Type.OBJECT,
            properties: {
                Anxiety: { type: Type.NUMBER, description: "A score from 1-10 indicating anxiety level." },
                Mood: { type: Type.NUMBER, description: "A score from 1-10 indicating mood level." },
                Stress: { type: Type.NUMBER, description: "A score from 1-10 indicating stress level." },
            },
            required: ['Anxiety', 'Mood', 'Stress'],
            description: "A quantitative analysis of key areas on a scale of 1 to 10."
        },
        concerns: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Areas where answers might indicate challenges." },
        strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Areas suggesting resilience or positive coping." },
        suggestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-5 concrete, gentle suggestions for well-being." },
        disclaimer: { type: Type.STRING, description: "A clear disclaimer stating this is not a medical diagnosis." }
    },
    required: ['patientInfo', 'summary', 'moodAnalysis', 'concerns', 'strengths', 'suggestions', 'disclaimer']
};

export const analyzeAnswers = async (answers: Answer[], user: User): Promise<ReportData> => {
    const prompt = `A user has completed a mental health questionnaire. 
    User Information:
    - Age: ${user.age}
    - Gender: ${user.gender}
    - Email: ${user.email}

    Here are their answers:
    ${JSON.stringify(answers, null, 2)}

    Analyze these answers thoughtfully and empathetically. Generate a response in the specified JSON format.
    - For 'patientInfo', use the provided user information.
    - For 'moodAnalysis', provide a quantitative score from 1 (low) to 10 (high) for 'Anxiety', 'Mood', and 'Stress' based on the answers.
    - For 'concerns' and 'strengths', provide each point as a separate string in the array.
    - For 'suggestions', provide 3-5 concrete, actionable tips as separate strings in the array.
    - The 'summary' should be a brief, supportive overview.
    - The 'disclaimer' must state this is not a diagnosis and recommend consulting a professional.
    Be encouraging and avoid alarming language.`;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: reportSchema,
            }
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as ReportData;
    } catch (error) {
        console.error("Error analyzing answers:", error);
        throw new Error("Failed to analyze answers with AI. Please try again.");
    }
};

const doctorSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            name: { type: Type.STRING, description: "Full name of the doctor or clinic." },
            specialty: { type: Type.STRING, description: "e.g., Psychiatrist, Psychologist, Therapist." },
            address: { type: Type.STRING, description: "Full street address." },
            phone: { type: Type.STRING, description: "Contact phone number." },
            website: { type: Type.STRING, description: "Official website URL, if available." },
        },
        required: ['name', 'specialty', 'address', 'phone']
    }
};

export const findNearbyDoctors = async (lat: number, lon: number): Promise<Doctor[]> => {
    const prompt = `Find a list of 5-7 real or realistic-looking mental health professionals (psychiatrists, psychologists, therapists) near latitude ${lat} and longitude ${lon}. Provide their name, specialty, a plausible address, and a phone number. If a website is commonly available, include it. The data must be in the specified JSON format.`;
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: doctorSchema,
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as Doctor[];
    } catch (error) {
        console.error("Error finding doctors:", error);
        throw new Error("Failed to find nearby doctors with AI. Please try again.");
    }
};

export const createChat = (): Chat => {
    return ai.chats.create({
        model: model,
        config: {
            systemInstruction: 'You are RIPEX, a friendly and empathetic mental health support chatbot. Your goal is to provide a safe, non-judgmental space for users to express their feelings. Offer supportive conversation, active listening, and gentle guidance. Do not provide medical advice, diagnoses, or treatment plans. If a user expresses severe distress or mentions self-harm, gently guide them to seek immediate professional help and provide a crisis hotline number like the 988 Suicide & Crisis Lifeline. Keep your responses concise and caring.',
        },
    });
};

const factsSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING, description: "A catchy title for the fact or snippet." },
            snippet: { type: Type.STRING, description: "A short, engaging paragraph (2-3 sentences) about the mental health topic." },
        },
        required: ['title', 'snippet']
    }
};

export const generateMentalHealthFacts = async (): Promise<Fact[]> => {
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: "Generate 3 short, engaging, and positive facts or news snippets about mental health, wellness, or recent psychological findings. Format the output as JSON according to the schema.",
            config: {
                responseMimeType: "application/json",
                responseSchema: factsSchema
            }
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as Fact[];
    } catch (error) {
        console.error("Error generating facts:", error);
        // Return a fallback array so the UI doesn't break
        return [
            { title: "Mindful Moments", snippet: "Taking just a few minutes each day to practice mindfulness can reduce stress and improve focus. Try focusing on your breath." },
            { title: "The Power of Connection", snippet: "Strong social connections can improve mental well-being. Reach out to a friend or family member today." }
        ];
    }
};

const helplinesSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            name: { type: Type.STRING, description: "The official name of the helpline or organization." },
            phone: { type: Type.STRING, description: "The contact phone number." },
            description: { type: Type.STRING, description: "A brief description of the services offered." },
            website: { type: Type.STRING, description: "The official website URL." },
        },
        required: ['name', 'phone', 'description']
    }
};

export const getEmergencyContacts = async (): Promise<Helpline[]> => {
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: "Provide a list of major national mental health helplines for the USA. Must include the 988 Suicide & Crisis Lifeline, The Trevor Project, and NAMI Helpline. Ensure the output is JSON conforming to the schema.",
            config: {
                responseMimeType: "application/json",
                responseSchema: helplinesSchema
            }
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as Helpline[];
    } catch (error) {
        console.error("Error fetching helplines:", error);
        // Return a hardcoded fallback list
        return [
            { name: "988 Suicide & Crisis Lifeline", phone: "988", description: "Provides 24/7, free and confidential support for people in distress, prevention and crisis resources for you or your loved ones.", website: "https://988lifeline.org/" },
            { name: "NAMI Helpline", phone: "1-800-950-NAMI (6264)", description: "The National Alliance on Mental Illness provides advocacy, education, support and public awareness so that all individuals and families affected by mental illness can build better lives.", website: "https://www.nami.org/" },
            { name: "The Trevor Project", phone: "1-866-488-7386", description: "The leading national organization providing crisis intervention and suicide prevention services to lesbian, gay, bisexual, transgender, queer & questioning (LGBTQ) young people under 25.", website: "https://www.thetrevorproject.org/" }
        ];
    }
};

const lifestyleContentSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING, description: "A catchy title for the tip or content." },
            content: { type: Type.STRING, description: "A short, engaging paragraph (2-4 sentences) about the topic." },
            knowMoreQuery: { type: Type.STRING, description: "A concise Google search query for users who want to learn more about this tip." }
        },
        required: ['title', 'content', 'knowMoreQuery']
    }
};

export const generateLifestyleContent = async (category: string): Promise<LifestyleContent[]> => {
    const prompt = `Generate 4 actionable, beginner-friendly tips about "${category}". For each tip, provide a concise Google search query string (knowMoreQuery) so the user can learn more. The tips should be practical and easy to follow. Format the output as JSON according to the schema.`;
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: lifestyleContentSchema
            }
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as LifestyleContent[];
    } catch (error) {
        console.error(`Error generating lifestyle content for ${category}:`, error);
        // Return category-specific fallback data
        const fallbacks: { [key: string]: LifestyleContent[] } = {
            Meditation: [
                { title: "Start Small", content: "Begin with just 5 minutes of quiet time. Focus on your breath without trying to change it. Consistency is more important than duration.", knowMoreQuery: "5 minute guided meditation for beginners" },
                { title: "Find a Comfortable Spot", content: "Sit or lie down in a comfortable position where you won't be disturbed. You don't need a special cushion to start.", knowMoreQuery: "comfortable meditation positions" }
            ],
            Yoga: [
                { title: "Gentle Stretches", content: "Start with simple stretches like Cat-Cow or Child's Pose. These are great for warming up the spine and releasing tension.", knowMoreQuery: "beginner yoga poses for back pain" },
                { title: "Listen to Your Body", content: "Yoga isn't about forcing yourself into a pretzel. If a pose hurts, gently back off. The goal is mindful movement, not pain.", knowMoreQuery: "how to listen to your body in yoga" }
            ],
            Sleep: [
                { title: "Create a Routine", content: "Go to bed and wake up around the same time each day, even on weekends. This helps regulate your body's internal clock.", knowMoreQuery: "benefits of a consistent sleep schedule" },
                { title: "Digital Detox", content: "Avoid screens (phones, tablets, TVs) for at least 30-60 minutes before bed. The blue light can interfere with melatonin production.", knowMoreQuery: "blue light effect on sleep" }
            ],
            Nutrition: [
                { title: "Stay Hydrated", content: "Drinking enough water throughout the day can improve energy levels and brain function. Carry a reusable water bottle as a reminder.", knowMoreQuery: "benefits of staying hydrated for mental clarity" },
                { title: "Add One Vegetable", content: "Focus on adding, not just subtracting. Try adding one extra serving of vegetables to your lunch or dinner.", knowMoreQuery: "easy ways to add vegetables to your diet" }
            ],
        };
        return fallbacks[category] || [{ title: "Error", content: "Could not load content at this time. Please try again later.", knowMoreQuery: "mental wellness tips" }];
    }
};