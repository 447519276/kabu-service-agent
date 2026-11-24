// import { OpenAIEmbeddings } from "@langchain/openai";
// 免费的转向量库
import { env } from "@huggingface/transformers";
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { PGVectorStore } from "@langchain/community/vectorstores/pgvector";
import pg from "pg";
import { loadKnowledgeBase, splitDocuments } from "./loader";

// 构建知识库索引
export async function buildKnowledgeIndex() {
    console.log("🚀 开始构建知识库索引...");

    // 1.加载文档
    const docs = await loadKnowledgeBase();

    // 2.分割文档
    const chunks = await splitDocuments(docs);

    // 设置模型缓存目录
    env.cacheDir = "./model_cache";

    // 3.初始化Embedding 模型
    console.log("🔤 初始化 Embedding 模型...");
    const embeddings = new HuggingFaceTransformersEmbeddings({
        model: "Xenova/all-MiniLM-L6-v2", // 轻量级模型
    });

    // 连接pg
    const pool = new pg.Pool({
        connectionString: process.env.DATABASE_URL,
    });

    // 批量写入向量数据库
    const vectorStore = new PGVectorStore(embeddings, {
        pool,
        tableName: "documents",
        columns: {
            idColumnName: "id",
            vectorColumnName: "embedding",
            contentColumnName: "content",
            metadataColumnName: "metadata",
        },
    });

    // 自动建表
    await vectorStore.ensureTableInDatabase();
    console.log(`✅ 知识库索引构建完成，共 ${chunks.length} 个向量`);
    return vectorStore;
}
