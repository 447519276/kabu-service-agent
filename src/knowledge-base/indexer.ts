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

    env.allowRemoteModels = true;
    // 切换镜像源
    env.remoteHost = "hf-mirror.com";
    env.backends.setPriority(["wasm"]);
    // 可选：开启debug日志看下载详情
    // env.logger.setLevel("debug");
    // env.cacheDir = "./model_cache";
    // 3.初始化Embedding 模型
    console.log("🔤 初始化 Embedding 模型...");
    const embeddings = new HuggingFaceTransformersEmbeddings({
        model: "Xenova/all-MiniLM-L6-v2", // 轻量级模型
        // 底层 pretrained 参数放这里
        pretrainedOptions: {
            progress_callback: (info) => {
                console.log("加载进度：", info);
            },
        },
    });

    console.log("🔤 Embedding 模型初始化完成...");
    // 连接pg
    const pool = new pg.Pool({
        connectionString: process.env.DATABASE_URL,
    });
    console.log("🔤 数据库连接成功...");

    // 初始化向量数据库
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
    console.log("🔤 向量数据库初始化完成...");

    // 批量写入向量数据库
    await vectorStore.addDocuments(chunks);
    console.log("🔤 向量数据库写入完成...");

    // 自动建表
    await vectorStore.ensureTableInDatabase();
    console.log(`✅ 知识库索引构建完成，共 ${chunks.length} 个向量`);
    return vectorStore;
}
// 执行索引构建
if (require.main === module) {
    buildKnowledgeIndex().catch(console.error);
}
