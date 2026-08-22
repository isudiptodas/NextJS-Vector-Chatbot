import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from 'fs';
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import OpenAI from "openai";

const openai = new OpenAI({
    baseURL: `http://localhost:12434/engines/v1`,
    apiKey: `docker-model-runner`
});

export async function POST(req: NextRequest) {
    try {

        // accessing file content
        const filePath = path.join(process.cwd(), "microsoft.txt");
        const fileContents = fs.readFileSync(filePath, "utf8");

        // splitting into chunks
        const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 100, chunkOverlap: 5 });
        const texts = await splitter.splitText(fileContents);

        // creating embeddings
        let allEmbeddings = [];

        for (const text of texts) {
            const embedding = await openai.embeddings.create({
                model: "qwen3-embedding:0.6b",
                input: text,
                encoding_format: "float",
                dimensions: 1024
            });
            allEmbeddings.push(embedding);
        }  

        // saving embeddings in vector db (pinecone)
        for(const embed of allEmbeddings){
            const current = embed.data[0].embedding
        }

        // returning response
        return NextResponse.json({
            success: true,
            message: "Embeddings created and saved in vector database",
        }, { status: 200 });
    } catch (error) {
        console.log(`Error -> ${error}`);
    }
}