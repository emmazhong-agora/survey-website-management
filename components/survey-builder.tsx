"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, Trash2, GripVertical } from "lucide-react"
import { useRouter } from "next/navigation"

interface Question {
  id: string
  questionText: string
  questionType: string
  options: string[]
  isRequired: boolean
}

export function SurveyBuilder({
  surveyId,
  initialTitle = "",
  initialDescription = "",
  initialQuestions = [],
}: {
  surveyId?: string
  initialTitle?: string
  initialDescription?: string
  initialQuestions?: Question[]
}) {
  const router = useRouter()
  const [title, setTitle] = useState(initialTitle)
  const [description, setDescription] = useState(initialDescription)
  const [questions, setQuestions] = useState<Question[]>(initialQuestions)
  const [saving, setSaving] = useState(false)

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: Date.now().toString(),
        questionText: "",
        questionType: "text",
        options: [],
        isRequired: false,
      },
    ])
  }

  const updateQuestion = (id: string, field: string, value: any) => {
    setQuestions(questions.map((q) => (q.id === id ? { ...q, [field]: value } : q)))
  }

  const deleteQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id))
  }

  const addOption = (questionId: string) => {
    setQuestions(questions.map((q) => (q.id === questionId ? { ...q, options: [...q.options, ""] } : q)))
  }

  const updateOption = (questionId: string, optionIndex: number, value: string) => {
    setQuestions(
      questions.map((q) =>
        q.id === questionId ? { ...q, options: q.options.map((opt, i) => (i === optionIndex ? value : opt)) } : q,
      ),
    )
  }

  const deleteOption = (questionId: string, optionIndex: number) => {
    setQuestions(
      questions.map((q) =>
        q.id === questionId ? { ...q, options: q.options.filter((_, i) => i !== optionIndex) } : q,
      ),
    )
  }

  const handleSubmit = async () => {
    if (!title.trim()) {
      alert("Please enter a survey title")
      return
    }

    if (questions.length === 0) {
      alert("Please add at least one question")
      return
    }

    setSaving(true)

    try {
      const response = await fetch(surveyId ? `/api/surveys/${surveyId}` : "/api/surveys", {
        method: surveyId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          questions: questions.map((q, index) => ({
            questionText: q.questionText,
            questionType: q.questionType,
            options: q.questionType === "multiple_choice" ? q.options.filter((o) => o.trim()) : null,
            isRequired: q.isRequired,
            orderIndex: index,
          })),
        }),
      })

      if (response.ok) {
        router.push("/admin/surveys")
      } else {
        alert(surveyId ? "Failed to update survey" : "Failed to create survey")
      }
    } catch (error) {
      console.error("[v0] Save error:", error)
      alert("An error occurred")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Survey Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Survey Title *</Label>
            <Input
              id="title"
              placeholder="e.g., Customer Satisfaction Survey"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the purpose of this survey"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Questions</h2>
          <Button onClick={addQuestion} variant="outline" className="gap-2 bg-transparent">
            <Plus className="h-4 w-4" />
            Add Question
          </Button>
        </div>

        {questions.map((question, index) => (
          <Card key={question.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GripVertical className="h-5 w-5 text-slate-400" />
                  <span className="font-semibold">Question {index + 1}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => deleteQuestion(question.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Question Text *</Label>
                <Input
                  placeholder="Enter your question"
                  value={question.questionText}
                  onChange={(e) => updateQuestion(question.id, "questionText", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Question Type</Label>
                <Select
                  value={question.questionType}
                  onValueChange={(value) => updateQuestion(question.id, "questionType", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text Answer</SelectItem>
                    <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                    <SelectItem value="rating">Rating (1-5)</SelectItem>
                    <SelectItem value="yes_no">Yes/No</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {question.questionType === "multiple_choice" && (
                <div className="space-y-2">
                  <Label>Options</Label>
                  {question.options.map((option, optIndex) => (
                    <div key={optIndex} className="flex gap-2">
                      <Input
                        placeholder={`Option ${optIndex + 1}`}
                        value={option}
                        onChange={(e) => updateOption(question.id, optIndex, e.target.value)}
                      />
                      <Button variant="ghost" size="sm" onClick={() => deleteOption(question.id, optIndex)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={() => addOption(question.id)} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Option
                  </Button>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Checkbox
                  id={`required-${question.id}`}
                  checked={question.isRequired}
                  onCheckedChange={(checked) => updateQuestion(question.id, "isRequired", checked)}
                />
                <Label htmlFor={`required-${question.id}`} className="font-normal">
                  Required question
                </Label>
              </div>
            </CardContent>
          </Card>
        ))}

        {questions.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-slate-600 mb-4">No questions added yet</p>
              <Button onClick={addQuestion} variant="outline" className="gap-2 bg-transparent">
                <Plus className="h-4 w-4" />
                Add Your First Question
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex gap-4">
        <Button onClick={handleSubmit} disabled={saving} className="flex-1">
          {surveyId ? (saving ? "Saving..." : "Save Changes") : saving ? "Creating..." : "Create Survey"}
        </Button>
        <Button variant="outline" onClick={() => router.push("/admin/surveys")} disabled={saving}>
          Cancel
        </Button>
      </div>
    </div>
  )
}
