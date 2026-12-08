import { sendMessage } from "./action";
import { useEffect } from "react";

export default function ChatInput({ thread_id }: { thread_id: string }) {
    // 初始化会话
    const init = async () => {
        await sendMessage(thread_id, true);
    };
    useEffect(() => {
        void init();
    }, []);
    return (
        <div>
            <form
                action={sendMessage.bind(null, thread_id, false)}
                className="flex items-center gap-2 px-4 py-3"
            >
                <input
                    type="text"
                    name="message"
                    className="flex-1 rounded-md border border-neutral-300 bg-transparent px-3 py-2 text-foreground placeholder:text-neutral-500 dark:border-neutral-700"
                    placeholder="输入你的问题"
                />
                <button
                    type="submit"
                    className="rounded-md bg-neutral-900 px-3 py-2 text-white disabled:opacity-50"
                >
                    发送
                </button>
            </form>
        </div>
    );
}
