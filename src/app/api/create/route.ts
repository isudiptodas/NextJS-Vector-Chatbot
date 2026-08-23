import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from 'fs';
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import OpenAI from "openai";
import { isCollectionExist, createCollection, insertChunk } from '@/utils/qdrant';

const openai = new OpenAI({
    baseURL: `http://localhost:12434/engines/v1`,
    apiKey: `docker-model-runner`
});

export async function POST() {
    try {

        // accessing file content
        const filePath = path.join(process.cwd(), "microsoft.txt");
        const fileContents = fs.readFileSync(filePath, "utf8");

        // splitting into chunks
        const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 100, chunkOverlap: 5 });
        const texts = await splitter.splitText(fileContents);

        // creating embeddings
        let allEmbeddings: number[][] = [];

        for (const text of texts) {
            const response = await openai.embeddings.create({
                model: "qwen3-embedding:0.6b",
                input: text,
                encoding_format: "float",
                dimensions: 1024
            });

            const vector = response.data[0].embedding;
            allEmbeddings.push(vector);
        }

        //storing chunks & embeddings in vector DB (qdrant)
        const collectionExists = await isCollectionExist(process.env.QDRANT_COLLECTION_NAME as string);
        if (collectionExists) {
            insertChunk(process.env.QDRANT_COLLECTION_NAME as string, texts, allEmbeddings)
        }
        else {
            await createCollection(process.env.QDRANT_COLLECTION_NAME as string, 1024);
            await insertChunk(process.env.QDRANT_COLLECTION_NAME as string, texts, allEmbeddings)
        }

        // returning response
        return NextResponse.json({
            success: true,
            message: "Embeddings created and saved in vector database",
        }, { status: 200 });
    } catch (error) {
        console.log(`Error -> ${error}`);
        return NextResponse.json({
            success: false,
            message: "SOMETHING WENT WRONG",
        }, { status: 500 });
    }
}