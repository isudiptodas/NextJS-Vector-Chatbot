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

        const completion = await openai.completions.create({
            model: "gpt-3.5-turbo-instruct",
            prompt: "Write a tagline for an ice cream shop.",
        });

        return NextResponse.json({
            success: true,
            message: "Okk",
        }, { status: 200 });
    } catch (error) {
        console.log(`Error -> ${error}`);
        return NextResponse.json({
            success: false,
            message: "SOMETHING WENT WRONG",
        }, { status: 500 });
    }
}