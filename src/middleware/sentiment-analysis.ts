import { createMiddleware } from "langchain";

// 简单的情感分析
function detectSentiment(text: string): "positive" | "neutral" | "negative" {
    const negativeWords = ["生气", "失望", "愤怒", "垃圾", "骗子"];
    const positiveWords = [
        "开心",
        "满意",
        "高兴",
        "感谢",
        "支持",
        "谢谢",
        "好",
    ];
    const hasNegative = negativeWords.some((word) => {
        return text.includes(word);
    });
    const hasPositive = positiveWords.some((word) => {
        return text.includes(word);
    });
    if (hasNegative) {
        return "negative";
    }
    if (hasPositive) {
        return "positive";
    }
    return "neutral";
}

// 情感分析中间件
export const sentimentAnalysisMiddleware = createMiddleware({
    name: "SentimentAnalysis",
    beforeModel: async (request) => {
        const userMessage = request.messages.findLast((m) => m.role === "user");
        if (userMessage && typeof userMessage.content === "string") {
            const sentiment = detectSentiment(userMessage.content);

            // 添加元数据
            request.metadata = {
                ...request.metadata,
                userSentiment: sentiment,
            };

            // 如果检测到负面情绪，添加特殊指令
            if (sentiment === "negative") {
                request.messages.push({
                    role: "system",
                    content:
                        "⚠️ 用户情绪负面，请特别注意：\n1. 保持冷静和专业\n2. 表达理解和歉意\n3. 提供明确的结果",
                });
            }
        }
    },
});
