import { tool } from "@langchain/core/tools";
import { OllamaEmbeddings } from "@langchain/ollama";
import { QdrantVectorStore } from "@langchain/qdrant";
import { z } from "zod";

// 初始化Embedding 模型
const embeddings = new OllamaEmbeddings({
    model: "bge-m3", // 换成 bge-m3 中文更强
    baseUrl: process.env.OLLAMA_BASE_URL,
});

const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
    url: process.env.QDRANT_URL,
    collectionName: "knowledge_base",
});

// 创建检索器
const retriever = vectorStore.asRetriever({
    k: 3, // 返回3条结果
});

// 知识库搜索工具
export const searchKnowledgeBase = tool(
    async ({ query }) => {
        console.log(`[Knowledge Search] 搜索："${query}"`);

        // 执行检索
        const docs = await retriever.invoke(query);

        if (docs.length === 0) {
            return "未在知识库中找到相关信息";
        }

        // 格式化结果
        const formattedDocs = docs.map((doc, index) => {
            const source = doc.metadata.source || "位置来源";
            return `【文档 ${index + 1}】 来源：${source}\n${doc.pageContent}\n`;
        });
        return formattedDocs;
    },
    {
        name: "search_knowledge_base",
        description:
            "搜索飞盘规则知识库，包括中文和英文文档。当用户询问规则相关时调用此工具。",
        schema: z.object({
            query: z.string().describe("搜索关键词或问题描述"),
        }),
    }
);
