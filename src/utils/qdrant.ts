import { QdrantClient } from '@qdrant/js-client-rest';

export const client = new QdrantClient({
    url: process.env.QDRANT_CLUSTER_ENDPOINT as string,
    apiKey: process.env.QDRANT_API_KEY as string
});

export async function isCollectionExist(name: string) {
    try {
        const response = await client.getCollections();
        const collectionNames = response.collections.map((collection) => collection.name);

        if (collectionNames.includes(name.trim())) {
            return true;
        }

        return false;
    } catch (error) {
        console.error("QDRANT ERROR: ", error);
        throw error;
    }
}

export async function createCollection(name: string, dimension: number) {
    try {
        await client.createCollection(name.trim(), {
            vectors: {
                size: dimension,
                distance: 'Cosine',
            },
            optimizers_config: {
                default_segment_number: 2,
            },
            replication_factor: 2,
        });

        console.log("Collection created");
    } catch (error) {
        console.error("QDRANT ERROR: ", error);
        throw error;
    }
}

export async function insertChunk(collection: string, textChunks: string[], embeddings: number[][]) {
    try {
        let allPoints = [];

        for (let i = 0; i < textChunks.length; i++) {
            const current = {
                id: i + 1,
                vector: embeddings[i],
                payload: {
                    chunk: textChunks[i]
                }
            }
            allPoints.push(current);
        }

        await client.upsert(collection, {
            wait: true,
            points: allPoints
        });

        console.log("All embeddings stored in collection");

    } catch (error) {
        console.error("QDRANT ERROR: ", error);
        throw error;
    }
}

export async function queryVector(embeddings: number[], collectionName: string){
    const allTexts = []
    try {
        const result = await client.query(collectionName, {
            query: embeddings,
            limit: 20,
            with_payload: true
        });

        if(result){
            for(const chunk of result.points){
                const text = chunk.payload?.chunk
                allTexts.push(text)
            }

            return allTexts;
        }

        return [];
    } catch (error) {
        console.error("QDRANT ERROR: ", error);
        throw error;
    }
}