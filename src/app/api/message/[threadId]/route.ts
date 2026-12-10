// import { NextResponse } from "next/server";
// import pool from "@/lib/db";

// export async function GET(
//     request: Request,
//     { params }: { params: { threadId: string } }
// ) {
//     const { rows } = await pool.query(
//         `SELECT id,role,content,created_at from message WHERE thread_id =$1 ORDER BY created_at ASC`,
//         [params.threadId]
//     );
//     return NextResponse.json(rows);
// }
