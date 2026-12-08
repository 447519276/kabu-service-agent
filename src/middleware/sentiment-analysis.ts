/*
 * @Author: qinhao 447519276@qq.com
 * @Date: 2026-11-26 15:26:55
 * @LastEditors: qinhao 447519276@qq.com
 * @LastEditTime: 2026-11-30 17:12:02
 * @FilePath: \service-agent\src\middleware\sentiment-analysis.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { createMiddleware, SystemMessage } from "langchain";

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
    beforeModel: async (state) => {
        const messages = state.messages;
        const lastMsg = messages.at(-1);
        if (!lastMsg) return;
        const exist = messages.some((msg) => {
            return (
                msg.type == "system" &&
                detectSentiment(msg.content as string) == "negative"
            );
        });
        const isHuman = lastMsg.type == "human";
        let sentiment = "neutral";
        if (isHuman && typeof lastMsg.content === "string") {
            sentiment = detectSentiment(lastMsg.content);
            // 如果检测到负面情绪，添加特殊指令
            if (sentiment === "negative") {
                if (!exist) {
                    messages.unshift(
                        new SystemMessage({
                            content:
                                "⚠️ 用户情绪负面，请特别注意：\n1. 保持冷静和专业\n2. 表达理解和歉意\n3. 提供明确的结果",
                        })
                    );
                }
            }
        }
        return {
            messages: state.messages,
            userSentiment: sentiment,
        };
    },
});
