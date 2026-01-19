import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { query } from "@/lib/db"
import { notFound } from "next/navigation"
import { SurveyBuilder } from "@/components/survey-builder"
import { AdminHeader } from "@/components/admin-header"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

function parseOptions(options: unknown): string[] {
  if (!options) return []
  if (Array.isArray(options)) return options.map(String)
  if (typeof options === "string") {
    try {
      const parsed = JSON.parse(options)
      return Array.isArray(parsed) ? parsed.map(String) : []
    } catch {
      return []
    }
  }
  return []
}

export default async function EditSurveyPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  const { id } = await params

  const surveyResult = await query("SELECT id, title, description FROM surveys WHERE id = $1", [id])
  if (surveyResult.rows.length === 0) {
    notFound()
  }

  const survey = surveyResult.rows[0]

  const questionsResult = await query(
    "SELECT id, question_text, question_type, options, is_required FROM survey_questions WHERE survey_id = $1 ORDER BY order_index",
    [id],
  )

  const initialQuestions = questionsResult.rows.map((q: any) => ({
    id: String(q.id),
    questionText: q.question_text ?? "",
    questionType: q.question_type ?? "text",
    options: parseOptions(q.options),
    isRequired: Boolean(q.is_required),
  }))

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
          <h1 className="text-2xl font-bold text-slate-900">Edit Survey</h1>
          <p className="text-sm text-slate-600 mt-1">Update survey details and questions</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <SurveyBuilder
          surveyId={String(survey.id)}
          initialTitle={survey.title ?? ""}
          initialDescription={survey.description ?? ""}
          initialQuestions={initialQuestions}
        />
      </div>
    </div>
  )
}

