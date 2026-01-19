import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { query } from "@/lib/db"
import { SurveyList } from "@/components/survey-list"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus } from "lucide-react"
import { AdminHeader } from "@/components/admin-header"

export default async function SurveysPage() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  const result = await query(
    `SELECT s.*, au.full_name as creator_name,
     (SELECT COUNT(*) FROM survey_responses WHERE survey_id = s.id) as response_count
     FROM surveys s
     LEFT JOIN admin_users au ON s.created_by = au.id
     ORDER BY s.created_at DESC`,
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminHeader username={session.username} />

      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Survey Management</h1>
              <p className="text-sm text-slate-600 mt-1">Create and manage your surveys</p>
            </div>
            <Link href="/admin/surveys/create">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create Survey
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <SurveyList surveys={result.rows} />
      </div>
    </div>
  )
}
