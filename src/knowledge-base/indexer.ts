/*
 * @Author: qinhao 447519276@qq.com
 * @Date: 2026-11-24 14:07:50
 * @LastEditors: qinhao 447519276@qq.com
 * @LastEditTime: 2026-11-30 14:49:23
 * @FilePath: \service-agent\src\knowledge-base\indexer.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import dotenv from "dotenv";
import { OllamaEmbeddings } from "@langchain/ollama";
import { QdrantVectorStore } from "@langchain/qdrant";
import { loadKnowledgeBase, splitDocuments } from "./loader";

dotenv.config();

// 构建知识库索引
export async function buildKnowledgeIndex() {
    console.log("🚀 开始构建知识库索引...");

    // 1.加载文档
    const docs = await loadKnowledgeBase();

    // 2.分割文档
    const chunks = await splitDocuments(docs);

    // 3.初始化Embedding 模型
    console.log("🔤 初始化 Embedding 模型...");
    const embeddings = new OllamaEmbeddings({
        model: "bge-m3", // 换成 bge-m3 中文更强
        baseUrl: process.env.OLLAMA_BASE_URL,
    });

    console.log("🔤 Embedding 模型初始化完成...");

    console.log("🔤 Qdrant向量库初始化...");
    const vectorStore = await QdrantVectorStore.fromDocuments(
        chunks,
        embeddings,
        {
            url: process.env.QDRANT_URL,
            apiKey: process.env.QDRANT_API_KEY || undefined,
            collectionName: "knowledge_base",
        }
    );
    console.log("🔤 向量数据库写入完成...");
    console.log(`✅ 知识库索引构建完成，共 ${chunks.length} 个向量`);

    return vectorStore;
}
// 执行索引构建
if (require.main === module) {
    buildKnowledgeIndex().catch(console.error);
}
