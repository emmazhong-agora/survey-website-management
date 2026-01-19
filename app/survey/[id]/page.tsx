import { query } from "@/lib/db"
import { notFound } from "next/navigation"
import { SurveyForm } from "@/components/survey-form"

export default async function SurveyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const surveyResult = await query("SELECT * FROM surveys WHERE id = $1 AND is_active = true", [id])

  if (surveyResult.rows.length === 0) {
    notFound()
  }

  const survey = surveyResult.rows[0]

  const questionsResult = await query("SELECT * FROM survey_questions WHERE survey_id = $1 ORDER BY order_index ASC", [
    id,
  ])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-1 w-12 bg-blue-600 rounded"></div>
              <span className="text-sm font-semibold text-blue-600 uppercase tracking-wide">Agora Survey</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-3">{survey.title}</h1>
            {survey.description && <p className="text-slate-600 leading-relaxed">{survey.description}</p>}
          </div>

          <SurveyForm surveyId={survey.id} questions={questionsResult.rows} />
        </div>

        <div className="text-center mt-6 text-sm text-slate-500">
          <p>Powered by Agora Technical Support Team</p>
        </div>
      </div>
    </div>
  )
}
