import { queryVector } from '@/utils/qdrant'
import { NextRequest, NextResponse } from 'next/server'
import OpenAI from "openai";

const openai = new OpenAI({
    baseURL: `http://localhost:12434/engines/v1`,
    apiKey: `docker-model-runner`
});

export async function POST(req: NextRequest) {

    const body = await req.json();
    const { message } = body;

    try {
        const response = await openai.embeddings.create({
            model: "qwen3-embedding:0.6b",
            input: message,
            encoding_format: "float",
            dimensions: 1024
        });

        const vector = response.data[0].embedding;

        const data = await queryVector(vector, process.env.QDRANT_COLLECTION_NAME as string);

        const completion = await openai.chat.completions.create({
            model: "qwen2.5:1.5B-F16",
            messages: [
                {
                    role: "system",
                    content: `You are a smart assistant of Taakdoom.
                              Below, some context has been provided. Based on the provided context,
                              create a human-readable and proper answer.
                              If you don't find relevant information in the provided context,
                              humbly reply that you don't have enough context or understanding to answer the question.`,
                },
                {
                    role: "user",
                    content: `QUESTION: ${message}, CONTEXT:${JSON.stringify(data)}`,
                },
            ],
        });

        return NextResponse.json({
            success: true,
            message: "Okk",
            text: completion.choices[0].message.content
        }, { status: 200 });
    } catch (error) {
        console.log(`Chat error -> ${error}`);
        return NextResponse.json({
            success: false,
            message: "SOMETHING WENT WRONG",
        }, { status: 500 });
    }
}