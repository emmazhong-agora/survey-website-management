"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Eye, Edit, Link2, Trash2, BarChart3 } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useRouter } from "next/navigation"

interface Survey {
  id: number
  title: string
  description: string
  is_active: boolean
  created_at: string
  creator_name: string
  response_count: number
}

export function SurveyList({ surveys }: { surveys: Survey[] }) {
  const router = useRouter()
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteId) return

    setDeleting(true)
    try {
      const response = await fetch(`/api/surveys/${deleteId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        router.refresh()
        setDeleteId(null)
      }
    } catch (error) {
      console.error("[v0] Delete error:", error)
    } finally {
      setDeleting(false)
    }
  }

  const copyLink = (surveyId: number) => {
    const url = `${window.location.origin}/survey/${surveyId}`
    navigator.clipboard.writeText(url)
  }

  if (surveys.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <BarChart3 className="h-12 w-12 text-slate-400 mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No surveys yet</h3>
          <p className="text-slate-600 mb-4">Get started by creating your first survey</p>
          <Link href="/admin/surveys/create">
            <Button>Create Survey</Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="grid gap-4">
        {surveys.map((survey) => (
          <Card key={survey.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <CardTitle className="text-xl">{survey.title}</CardTitle>
                    <Badge variant={survey.is_active ? "default" : "secondary"}>
                      {survey.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <CardDescription className="line-clamp-2">{survey.description}</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-600 mt-2">
                <span>Created by {survey.creator_name || "Unknown"}</span>
                <span>•</span>
                <span>{survey.response_count} responses</span>
                <span>•</span>
                <span>{new Date(survey.created_at).toLocaleDateString()}</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 flex-wrap">
                <Link href={`/admin/surveys/${survey.id}/responses`}>
                  <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                    <Eye className="h-4 w-4" />
                    View Responses
                  </Button>
                </Link>
                <Link href={`/admin/surveys/${survey.id}/edit`}>
                  <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                    <Edit className="h-4 w-4" />
                    Edit
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 bg-transparent"
                  onClick={() => copyLink(survey.id)}
                >
                  <Link2 className="h-4 w-4" />
                  Copy Link
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-destructive bg-transparent"
                  onClick={() => setDeleteId(survey.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the survey and all its responses. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
