import pool from "./db";

// 初始化threadId
export const initThreadIdApi = async () => {
    const thread_id = crypto.randomUUID();
    await pool.query("INSERT INTO thread (thread_id) VALUES ($1)", [thread_id]);
    return thread_id;
};

// 插入消息
export const insertChartApi = async (
    thread_id: string,
    role: string,
    content: string
) => {
    await pool.query(
        "INSERT INTO message (thread_id,role,content) VALUES($1,$2,$3)",
        [thread_id, role, content]
    );
};

// 获取消息列表
export const getMessageListApi = async (thread_id: string) => {
    const { rows } = await pool.query(
        `SELECT id,role,content,created_at from message WHERE thread_id=$1 ORDER BY created_at ASC`,
        [thread_id]
    );
    return rows;
};
