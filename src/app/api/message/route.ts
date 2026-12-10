// /*
//  * @Author: qinhao 447519276@qq.com
//  * @Date: 2026-11-20 15:08:52
//  * @LastEditors: qinhao 447519276@qq.com
//  * @LastEditTime: 2026-12-03 16:40:06
//  * @FilePath: \service-agent\src\app\api\agent\route.ts
//  * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE'
//  */
// import { NextResponse } from "next/server";
// import pool from "@/lib/db";

// // 插入会话
// export async function GET() {
//     const threadId = crypto.randomUUID();
//     await pool.query("INSERT INTO thread (id) VALUES ($1)", [threadId]);
//     return NextResponse.json({ uuid: threadId });
// }
// // 插入消息
// export async function POST(request: Request) {
//     const { thread_id, role, content } = await request.json();
//     const msgId = crypto.randomUUID();
//     try {
//         if (!thread_id || !role || !content) {
//             return NextResponse.json({ error: "参数不全" }, { status: 400 });
//         }

//         await pool.query(
//             `INSERT INTO message(id,thread_id,role,content) VALUES ($1,$2,$3,$4)`,
//             [msgId, thread_id, role, content]
//         );
//         return NextResponse.json({
//             ok: true,
//             id: msgId,
//         });
//     } catch (err) {
//         return NextResponse.json({ error: "插入消息失败" }, { status: 500 });
//     }
// }
// // 读取消息
