import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { query } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { BarChart3, FileText, Plus, TrendingUp } from "lucide-react"
import { AdminHeader } from "@/components/admin-header"

export default async function AdminDashboard() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  // Get statistics
  const surveysResult = await query("SELECT COUNT(*) as count FROM surveys")
  const responsesResult = await query("SELECT COUNT(*) as count FROM survey_responses")
  const activeSurveysResult = await query("SELECT COUNT(*) as count FROM surveys WHERE is_active = true")

  const recentSurveysResult = await query(
    `SELECT s.*, au.full_name as creator_name,
     (SELECT COUNT(*) FROM survey_responses WHERE survey_id = s.id) as response_count
     FROM surveys s
     LEFT JOIN admin_users au ON s.created_by = au.id
     ORDER BY s.created_at DESC
     LIMIT 5`,
  )

  const recentResponsesResult = await query(
    `SELECT sr.*, s.title as survey_title
     FROM survey_responses sr
     JOIN surveys s ON sr.survey_id = s.id
     ORDER BY sr.submitted_at DESC
     LIMIT 10`,
  )

  const totalSurveys = Number.parseInt(surveysResult.rows[0].count)
  const totalResponses = Number.parseInt(responsesResult.rows[0].count)
  const activeSurveys = Number.parseInt(activeSurveysResult.rows[0].count)

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminHeader username={session.username} />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1>
          <p className="text-slate-600">Welcome back! Here's an overview of your survey system.</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Surveys</CardTitle>
              <FileText className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{totalSurveys}</div>
              <p className="text-sm text-slate-600 mt-1">{activeSurveys} active</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Responses</CardTitle>
              <BarChart3 className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{totalResponses}</div>
              <p className="text-sm text-slate-600 mt-1">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Avg per Survey</CardTitle>
              <TrendingUp className="h-5 w-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">
                {totalSurveys > 0 ? Math.round(totalResponses / totalSurveys) : 0}
              </div>
              <p className="text-sm text-slate-600 mt-1">Responses</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-4 flex-wrap">
            <Link href="/admin/surveys/create">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create New Survey
              </Button>
            </Link>
            <Link href="/admin/surveys">
              <Button variant="outline" className="gap-2 bg-transparent">
                <FileText className="h-4 w-4" />
                View All Surveys
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Recent Surveys and Responses */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Surveys */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Surveys</CardTitle>
                <Link href="/admin/surveys">
                  <Button variant="ghost" size="sm">
                    View All
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentSurveysResult.rows.length > 0 ? (
                <div className="space-y-4">
                  {recentSurveysResult.rows.map((survey) => (
                    <div key={survey.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900">{survey.title}</h4>
                        <p className="text-sm text-slate-600">{survey.response_count} responses</p>
                      </div>
                      <Link href={`/admin/surveys/${survey.id}/responses`}>
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-600">
                  <p>No surveys created yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Responses */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Responses</CardTitle>
            </CardHeader>
            <CardContent>
              {recentResponsesResult.rows.length > 0 ? (
                <div className="space-y-4">
                  {recentResponsesResult.rows.map((response) => (
                    <div key={response.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900">{response.survey_title}</h4>
                        <p className="text-sm text-slate-600">
                          {response.respondent_name || "Anonymous"} •{" "}
                          {new Date(response.submitted_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Link href={`/admin/surveys/${response.survey_id}/responses`}>
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-600">
                  <p>No responses yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
