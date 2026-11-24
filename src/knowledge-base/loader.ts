/*
 * @Author: qinhao 447519276@qq.com
 * @Date: 2026-11-23 17:32:13
 * @LastEditors: qinhao 447519276@qq.com
 * @LastEditTime: 2026-11-24 16:59:44
 * @FilePath: \service-agent\src\knowledge-base\loader.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/*
 * @Author: qinhao 447519276@qq.com
 * @Date: 2026-11-23 17:32:13
 * @LastEditors: qinhao 447519276@qq.com
 * @LastEditTime: 2026-11-24 14:07:28
 * @FilePath: \service-agent\src\knowledge-base\loader.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { DirectoryLoader } from "@langchain/classic/document_loaders/fs/directory";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Document } from "@langchain/core/documents";

// 加载知识文档
export async function loadKnowledgeBase(): Promise<Document[]> {
    console.log("📚 开始加载知识库文档...");

    // 加载所有文档
    const loader = new DirectoryLoader("./knowledge-base", {
        ".pdf": (path) => new PDFLoader(path),
    });

    const docs = await loader.load();
    console.log(`📚 加载了 ${docs.length} 个文档`);
    return docs;
}

// 分割文档为 chunks
export async function splitDocuments(docs: Document[]): Promise<Document[]> {
    console.log("✂️ 开始切割文档...");

    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 800, // 每个 chunk 800 字符
        chunkOverlap: 150, // 重叠 150 字符
        separators: [
            "\n\n", // 段落分隔（中英通用）
            "\n", // 单行换行
            "。", // 中文句号
            "！",
            "？",
            ". ", // 英文句号+空格（重点！英文不要单用 "."，容易把缩写 Mr.、U.S.A 切断）
            "! ",
            "? ",
            "；",
            "； ",
            "，", // 中文逗号
            ", ", // 英文逗号+空格
            " ", // 空格（英文单词之间）
            "", // 兜底：单个字符硬切
        ],
    });

    const chunks = await splitter.splitDocuments(docs);
    console.log(`✅ 切割为 ${chunks.length} 个 chunks`);
    return chunks;
}
