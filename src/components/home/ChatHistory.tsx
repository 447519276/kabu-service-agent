/*
 * @Author: qinhao 447519276@qq.com
 * @Date: 2026-11-30 17:52:06
 * @LastEditors: qinhao 447519276@qq.com
 * @LastEditTime: 2026-12-08 17:29:48
 * @FilePath: \service-agent\src\components\home\ChatHistory.tsx
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
"use client";
import { getMessageList } from "./action";
import { useState, useEffect } from "react";

type ChatMessage = {
    thread_id: string;
    role: string;
    content: string;
};
export default function ChatHistory({ thread_id }: { thread_id: string }) {
    const [history, setHistory] = useState<ChatMessage[]>([]);

    // 查询会话消息列表
    const getMessage = async () => {
        const res = await getMessageList(thread_id);
        setHistory(res);
    };
    useEffect(() => {
        void getMessage();
    }, []);

    if (history.length === 0) {
        return (
            <p className="px-4 py-6 text-center text-sm text-neutral-500">
                还没有聊天记录
            </p>
        );
    }

    return (
        <ul className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 py-6">
            {history.map((message) => (
                <li
                    key={message.thread_id}
                    className={
                        message.role === "user"
                            ? "ml-auto max-w-[80%] rounded-2xl bg-neutral-900 px-4 py-2 whitespace-pre-wrap text-white"
                            : "mr-auto max-w-[80%] rounded-2xl bg-neutral-100 px-4 py-2 whitespace-pre-wrap text-neutral-900"
                    }
                >
                    {message.content}
                </li>
            ))}
        </ul>
    );
}
