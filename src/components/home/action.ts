/*
 * @Author: qinhao 447519276@qq.com
 * @Date: 2026-12-01 11:49:03
 * @LastEditors: qinhao 447519276@qq.com
 * @LastEditTime: 2026-12-04 17:43:03
 * @FilePath: \service-agent\src\components\home\action.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
"use server";
import { customerServiceAgent } from "@/lib/agent";
import { revalidatePath } from "next/cache";

import {
    initThreadIdApi,
    insertChartApi,
    getMessageListApi,
} from "@/lib/messageService";

// 初始化threadId
export async function initThread() {
    const thread_id = await initThreadIdApi();
    return thread_id;
}

// 用户提问
export async function sendMessage(
    thread_id: string,
    init: boolean,
    formData?: FormData
) {
    let content;
    if (init) {
        content = "[init]";
    } else {
        const message = formData?.get("message");
        if (typeof message !== "string") return;

        content = message.trim();
        if (!content) return;
        await insertChartApi(thread_id, "user", content);
    }

    const config = {
        configurable: {
            thread_id: `session-${thread_id}`,
        },
    };
    try {
        const result = await customerServiceAgent.invoke(
            {
                messages: [
                    {
                        role: "user",
                        content,
                    },
                ],
            },
            config
        );
        await insertChartApi(
            thread_id,
            "assistant",
            result.messages.at(-1)?.content as string
        );
    } catch (err) {
        await insertChartApi(
            thread_id,
            "assistant",
            "访问人数过多，请稍后重试"
        );
    }
    revalidatePath("/");
}

// 获取消息列表
export const getMessageList = async (thread_id: string) => {
    const result = await getMessageListApi(thread_id);
    return result;
};
