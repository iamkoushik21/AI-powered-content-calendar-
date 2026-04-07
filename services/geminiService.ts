
import { GoogleGenAI, Type } from "@google/genai";
import { Calendar, CalendarPost, GenerationOptions, Platform } from "../types";

// Helper to generate a unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// Define the schema for the AI response to ensure strict JSON structure
const postSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "SEO friendly title for the post" },
    platform: { type: Type.STRING, description: "One of: YouTube, Instagram, LinkedIn, TikTok, Twitter, Facebook" },
    short_script: { type: Type.STRING, description: "A short hook or script outline (max 2 sentences)" },
    caption: { type: Type.STRING, description: "Engaging caption for the post" },
    hashtags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of 5 relevant hashtags" },
    thumbnail_prompt: { type: Type.STRING, description: "Visual description for an AI image generator" },
    post_time: { type: Type.STRING, description: "Suggested time to post (e.g., '09:00 AM')" },
    day_offset: { type: Type.INTEGER, description: "Day number (1-30) for this post batch" }
  },
  required: ["title", "platform", "short_script", "caption", "hashtags", "thumbnail_prompt", "post_time", "day_offset"]
};

const calendarResponseSchema = {
  type: Type.ARRAY,
  items: postSchema
};

// Generate content using gemini-3-flash-preview
export const generateCalendarContent = async (options: GenerationOptions): Promise<CalendarPost[]> => {
  // Always create a new instance before the call to ensure up-to-date API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Act as an expert social media strategist. 
    Create a content calendar for a creator in the "${options.niche}" niche.
    Target Audience Age Group: ${options.targetAge}.
    Target Country: ${options.targetCountry}.
    Tone: ${options.tone}.
    Platforms: ${options.platforms.join(', ')}.
    Frequency: ${options.frequency}.
    Additional Context: ${options.additionalInfo || 'None'}.

    Generate 7 days worth of content posts starting from today. 
    Distribute the posts across the selected platforms based on the frequency.
    Ensure the content is high quality, culturally relevant to ${options.targetCountry}, and appealing to ${options.targetAge} year olds.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: calendarResponseSchema,
        temperature: 0.7,
      }
    });

    const generatedData = JSON.parse(response.text || "[]");
    const today = new Date();
    
    return generatedData.map((item: any) => {
      const postDate = new Date(today);
      postDate.setDate(today.getDate() + (item.day_offset - 1));
      
      return {
        id: generateId(),
        date: postDate.toISOString().split('T')[0],
        title: item.title,
        platform: item.platform as Platform,
        short_script: item.short_script,
        caption: item.caption,
        hashtags: item.hashtags,
        thumbnail_prompt: item.thumbnail_prompt,
        post_time: item.post_time,
        status: 'Draft'
      } as CalendarPost;
    });

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw new Error("Failed to generate content.");
  }
};

// Extend calendar content using gemini-3-flash-preview
export const extendCalendarContent = async (currentCalendar: Calendar): Promise<CalendarPost[]> => {
  // Always create a new instance before the call to ensure up-to-date API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-flash-preview";
  
  const lastPost = [...currentCalendar.posts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  const startDate = lastPost ? new Date(lastPost.date) : new Date();
  startDate.setDate(startDate.getDate() + 1);

  const existingTitles = currentCalendar.posts.slice(-10).map(p => p.title).join(", ");

  const prompt = `
    Continue the content strategy for the "${currentCalendar.niche}" niche.
    Current Tone: ${currentCalendar.tone}.
    Previous topics covered: ${existingTitles}.
    
    Generate the NEXT 7 days of content.
    Ensure the new content builds on previous themes but remains fresh and avoids repetition.
    Distribute across: ${currentCalendar.platform_preference.join(', ')}.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: calendarResponseSchema,
        temperature: 0.8,
      }
    });

    const generatedData = JSON.parse(response.text || "[]");
    
    return generatedData.map((item: any, idx: number) => {
      const postDate = new Date(startDate);
      postDate.setDate(startDate.getDate() + idx);
      
      return {
        id: generateId(),
        date: postDate.toISOString().split('T')[0],
        title: item.title,
        platform: item.platform as Platform,
        short_script: item.short_script,
        caption: item.caption,
        hashtags: item.hashtags,
        thumbnail_prompt: item.thumbnail_prompt,
        post_time: item.post_time,
        status: 'Draft'
      } as CalendarPost;
    });
  } catch (error) {
    console.error("Extension Error:", error);
    throw error;
  }
};

export const regeneratePostField = async (currentValue: string, fieldName: string, context: string): Promise<string> => {
  // Always create a new instance before the call to ensure up-to-date API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    Rewrite the following ${fieldName} for a social media post.
    Current version: "${currentValue}"
    Context/Niche: ${context}
    Make it more engaging and optimized for high click-through rate.
    Return ONLY the new text string, no JSON, no markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || currentValue;
  } catch (error) {
    console.error("Regeneration Error:", error);
    return currentValue;
  }
};
