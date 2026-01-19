import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { SurveyBuilder } from "@/components/survey-builder"
import { AdminHeader } from "@/components/admin-header"

export default async function CreateSurveyPage() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminHeader username={session.username} />

      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-slate-900">Create New Survey</h1>
          <p className="text-sm text-slate-600 mt-1">Build your survey with custom questions</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <SurveyBuilder />
      </div>
    </div>
  )
}
