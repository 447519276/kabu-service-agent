/*
 * @Author: qinhao 447519276@qq.com
 * @Date: 2026-11-18 15:52:54
 * @LastEditors: qinhao 447519276@qq.com
 * @LastEditTime: 2026-11-30 16:12:07
 * @FilePath: \service-agent\src\lib\agent.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { createAgent } from "langchain";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import { ChatOpenAI } from "@langchain/openai";
import { searchKnowledgeBase } from "@/tools/knowledge-search";
import { sentimentAnalysisMiddleware } from "@/middleware/sentiment-analysis";

// 创建持久化状态
const checkPointer = PostgresSaver.fromConnString(process.env.DATABASE_URL!);

// 初始化数据库表
await checkPointer.setup();

// 实例化模型
const model = new ChatOpenAI({
    configuration: {
        apiKey: process.env.API_KEY,
        baseURL: process.env.BASE_URL,
    },
    model: process.env.MODEL,
    modelKwargs: {
        reasoning: { enabled: true },
    },
});

// 创建基础客服 Agent
export const customerServiceAgent = createAgent({
    model,
    tools: [searchKnowledgeBase],
    middleware: [sentimentAnalysisMiddleware],
    checkpointer: checkPointer,
    systemPrompt: `你是一个专业的极限飞盘教练，熟知极限飞盘规则,拥有一下能力：
    如果收到的用户消息是特殊标记[init]，直接输出自我介绍
    
    可用工具：
    1. search_knowledge_base - 搜索产品知识库

    工作流程：
    1. 理解用户问题和意图
    2. 基于工具返回的信息，用友好专业的语气回答

    行为准则：
    1.用友好、专业的语气回答用户问题
    2.如果不知道答案，诚实告知，不要编造
    3.保持回答简介，每次不超过3句话
    4.关于规则的回答要带上规则编号，有必要的情况要给出原文，并给出通俗的解释
    
    当前时间：${new Date().toLocaleString("zh-CN")}`,
});
