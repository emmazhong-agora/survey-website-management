import { type NextRequest, NextResponse } from "next/server"
import { getPool, query } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const { title, description, questions } = await request.json()

  if (!title || !questions || questions.length === 0) {
    return NextResponse.json({ error: "Title and questions are required" }, { status: 400 })
  }

  const pool = getPool()
  const client = await pool.connect()

  try {
    await client.query("BEGIN")

    const updateSurvey = await client.query(
      "UPDATE surveys SET title = $1, description = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3",
      [title, description || null, id],
    )

    if (updateSurvey.rowCount === 0) {
      await client.query("ROLLBACK")
      return NextResponse.json({ error: "Survey not found" }, { status: 404 })
    }

    await client.query("DELETE FROM survey_questions WHERE survey_id = $1", [id])

    for (const q of questions) {
      await client.query(
        `INSERT INTO survey_questions (survey_id, question_text, question_type, options, is_required, order_index)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          id,
          q.questionText,
          q.questionType,
          q.options ? JSON.stringify(q.options) : null,
          q.isRequired,
          q.orderIndex,
        ],
      )
    }

    await client.query("COMMIT")
    return NextResponse.json({ success: true })
  } catch (error) {
    await client.query("ROLLBACK")
    console.error("[v0] Update survey error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  } finally {
    client.release()
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    await query("DELETE FROM surveys WHERE id = $1", [id])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete survey error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
