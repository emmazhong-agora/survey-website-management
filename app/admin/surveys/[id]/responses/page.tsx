import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { query } from "@/lib/db"
import { notFound } from "next/navigation"
import { ResponsesList } from "@/components/responses-list"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { AdminHeader } from "@/components/admin-header"

export default async function ResponsesPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  const { id } = await params

  const surveyResult = await query("SELECT * FROM surveys WHERE id = $1", [id])

  if (surveyResult.rows.length === 0) {
    notFound()
  }

  const survey = surveyResult.rows[0]

  const responsesResult = await query(
    `SELECT sr.*, 
     (SELECT json_agg(json_build_object(
       'question_text', sq.question_text,
       'answer_text', sa.answer_text,
       'question_type', sq.question_type
     ) ORDER BY sq.order_index)
     FROM survey_answers sa
     JOIN survey_questions sq ON sa.question_id = sq.id
     WHERE sa.response_id = sr.id) as answers
     FROM survey_responses sr
     WHERE sr.survey_id = $1
     ORDER BY sr.submitted_at DESC`,
    [id],
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminHeader username={session.username} />

      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <Link href="/admin/surveys">
            <Button variant="ghost" size="sm" className="mb-2 gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Surveys
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">{survey.title}</h1>
          <p className="text-sm text-slate-600 mt-1">{responsesResult.rows.length} responses collected</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <ResponsesList responses={responsesResult.rows} />
      </div>
    </div>
  )
}
