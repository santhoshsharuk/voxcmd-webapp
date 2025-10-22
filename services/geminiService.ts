import { GoogleGenAI, GenerateContentResponse, FunctionDeclaration, Type } from "@google/genai";
import { NewsArticle } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const functionDeclarations: FunctionDeclaration[] = [
    {
        name: 'addTodo',
        parameters: {
            type: Type.OBJECT,
            properties: { task: { type: Type.STRING, description: 'The task to add to the to-do list.' } },
            required: ['task'],
        },
    },
    {
        name: 'createCalendarEvent',
        parameters: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING, description: 'The title of the calendar event.' },
                date: { type: Type.STRING, description: 'The date of the event in YYYY-MM-DD format. Infer from context, default to today if not specified.' },
                startTime: { type: Type.STRING, description: 'The start time of the event in HH:MM format.' },
                endTime: { type: Type.STRING, description: 'The end time of the event in HH:MM format. Default to one hour after start time if not specified.' },
            },
            required: ['title', 'date', 'startTime', 'endTime'],
        },
    },
    {
        name: 'setAlarm',
        parameters: {
            type: Type.OBJECT,
            properties: {
                time: { type: Type.STRING, description: 'The time for the alarm in HH:MM format.' },
                label: { type: Type.STRING, description: 'A descriptive label for the alarm.' },
            },
            required: ['time', 'label'],
        },
    },
    {
        name: 'startFocusSession',
        parameters: {
            type: Type.OBJECT,
            properties: {
                duration: { type: Type.NUMBER, description: 'The duration of the focus session in minutes. Default to 25 if not specified.' },
            },
            required: ['duration'],
        },
    },
    {
        name: 'trackMood',
        parameters: {
            type: Type.OBJECT,
            properties: {
                mood: { type: Type.STRING, enum: ['happy', 'neutral', 'sad', 'excited', 'stressed'], description: 'The user\'s current mood.' },
            },
            required: ['mood'],
        },
    },
];

export const analyzeUniversalCommand = async (command: string) => {
     try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Analyze the following user request and call the appropriate functions to fulfill it. The user might request multiple actions in one sentence. Today's date is ${new Date().toLocaleDateString('en-CA')}. Request: "${command}"`,
            config: {
                tools: [{ functionDeclarations }],
            },
        });
        
        return response.functionCalls || [];
    } catch (error) {
        console.error("Error analyzing command:", error);
        return [];
    }
};


/**
 * Generates text content using a simple prompt.
 * @param prompt The text prompt to send to the model.
 * @param systemInstruction An optional system instruction for the model.
 * @returns The generated text.
 */
export const generateText = async (prompt: string, systemInstruction?: string): Promise<string> => {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: systemInstruction ? 'gemini-2.5-pro' : 'gemini-2.5-flash',
            contents: prompt,
            config: {
                ...(systemInstruction && { systemInstruction }),
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error generating text:", error);
        return "Sorry, I couldn't generate a response. Please try again.";
    }
};

/**
 * Fetches news on a topic using Google Search grounding.
 * @param topic The news topic.
 * @returns A summary and a list of articles.
 */
export const fetchNews = async (topic: string): Promise<{ summary: string; articles: NewsArticle[] }> => {
    const prompt = `Provide a concise summary of the latest news about "${topic}".`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        const summary = response.text;
        
        const articles: NewsArticle[] = [];
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

        if (groundingChunks) {
            for (const chunk of groundingChunks) {
                if (chunk.web && chunk.web.uri) {
                    articles.push({
                        title: chunk.web.title || 'Untitled',
                        url: chunk.web.uri,
                        publisher: new URL(chunk.web.uri).hostname.replace('www.', ''),
                        snippet: chunk.web.title || '', // No snippet available directly, using title
                    });
                }
            }
        }
        
        // Remove duplicate URLs
        const uniqueArticles = articles.filter((article, index, self) =>
            index === self.findIndex((a) => a.url === article.url)
        );

        return { summary, articles: uniqueArticles.slice(0, 6) }; // Return summary and up to 6 articles

    } catch (error) {
        console.error("Error fetching news:", error);
        return {
            summary: "Sorry, I couldn't fetch the news. Please try again.",
            articles: [],
        };
    }
};