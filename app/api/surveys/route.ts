import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { title, description, questions } = await request.json()

    if (!title || !questions || questions.length === 0) {
      return NextResponse.json({ error: "Title and questions are required" }, { status: 400 })
    }

    // Insert survey
    const surveyResult = await query(
      "INSERT INTO surveys (title, description, created_by) VALUES ($1, $2, $3) RETURNING id",
      [title, description || null, session.userId],
    )

    const surveyId = surveyResult.rows[0].id

    // Insert questions
    for (const q of questions) {
      await query(
        `INSERT INTO survey_questions (survey_id, question_text, question_type, options, is_required, order_index)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          surveyId,
          q.questionText,
          q.questionType,
          q.options ? JSON.stringify(q.options) : null,
          q.isRequired,
          q.orderIndex,
        ],
      )
    }

    return NextResponse.json({ success: true, surveyId })
  } catch (error) {
    console.error("[v0] Create survey error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
