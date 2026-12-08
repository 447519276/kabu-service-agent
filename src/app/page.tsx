/*
 * @Author: qinhao 447519276@qq.com
 * @Date: 2026-11-18 14:54:20
 * @LastEditors: qinhao 447519276@qq.com
 * @LastEditTime: 2026-12-04 17:14:17
 * @FilePath: \service-agent\src\app\page.tsx
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
"use client";
import { Suspense } from "react";
import ChatHistory from "@/components/home/ChatHistory";
import ChatInput from "@/components/home/ChatInput";
import { useState, useEffect } from "react";
import { initThread } from "@/components/home/action";

export default function Home() {
    const [thread_id, setThreadId] = useState<string>();
    const getUUid = async () => {
        const res = await initThread();
        setThreadId(res);
    };
    useEffect(() => {
        getUUid();
    }, []);
    return (
        <div className="flex h-full flex-col">
            <div className="min-h-0 flex-3 overflow-y-auto border-b border-gray-900">
                <Suspense
                    fallback={
                        <p className="px-4 py-6 text-center text-sm text-neutral-500">
                            正在读取聊天记录…
                        </p>
                    }
                >
                    {thread_id && <ChatHistory thread_id={thread_id} />}
                </Suspense>
            </div>
            <div className="flex-1">
                {thread_id && <ChatInput thread_id={thread_id} />}
            </div>
        </div>
    );
}
