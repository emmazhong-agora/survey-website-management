import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const { surveyId, respondentName, respondentEmail, answers } = await request.json()

    if (!surveyId || !answers || answers.length === 0) {
      return NextResponse.json({ error: "Survey ID and answers are required" }, { status: 400 })
    }

    // Get IP address
    const forwarded = request.headers.get("x-forwarded-for")
    const ip = forwarded ? forwarded.split(",")[0] : request.headers.get("x-real-ip") || "unknown"

    // Insert response
    const responseResult = await query(
      `INSERT INTO survey_responses (survey_id, respondent_name, respondent_email, ip_address)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [surveyId, respondentName || null, respondentEmail || null, ip],
    )

    const responseId = responseResult.rows[0].id

    // Insert answers
    for (const answer of answers) {
      await query("INSERT INTO survey_answers (response_id, question_id, answer_text) VALUES ($1, $2, $3)", [
        responseId,
        answer.questionId,
        answer.answer,
      ])
    }

    return NextResponse.json({ success: true, responseId })
  } catch (error) {
    console.error("[v0] Submit response error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
