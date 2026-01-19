"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Card } from "@/components/ui/card"
import { CheckCircle2 } from "lucide-react"

interface Question {
  id: number
  question_text: string
  question_type: string
  options: string[] | null
  is_required: boolean
}

export function SurveyForm({ surveyId, questions }: { surveyId: number; questions: Question[] }) {
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [respondentName, setRespondentName] = useState("")
  const [respondentEmail, setRespondentEmail] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const updateAnswer = (questionId: number, value: string) => {
    setAnswers({ ...answers, [questionId]: value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate required questions
    for (const question of questions) {
      if (question.is_required && !answers[question.id]) {
        alert(`Please answer: ${question.question_text}`)
        return
      }
    }

    setSubmitting(true)

    try {
      const response = await fetch("/api/survey-responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          surveyId,
          respondentName,
          respondentEmail,
          answers: Object.entries(answers).map(([questionId, answer]) => ({
            questionId: Number.parseInt(questionId),
            answer,
          })),
        }),
      })

      if (response.ok) {
        setSubmitted(true)
      } else {
        alert("Failed to submit survey. Please try again.")
      }
    } catch (error) {
      console.error("[v0] Submit error:", error)
      alert("An error occurred. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-12">
        <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Thank You!</h2>
        <p className="text-slate-600">Your response has been recorded successfully.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="p-6 bg-slate-50 border-slate-200">
        <h3 className="font-semibold text-slate-900 mb-4">Your Information</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name (Optional)</Label>
            <Input
              id="name"
              placeholder="Enter your name"
              value={respondentName}
              onChange={(e) => setRespondentName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email (Optional)</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={respondentEmail}
              onChange={(e) => setRespondentEmail(e.target.value)}
            />
          </div>
        </div>
      </Card>

      {questions.map((question, index) => (
        <Card key={question.id} className="p-6">
          <Label className="text-base font-semibold text-slate-900 mb-4 block">
            {index + 1}. {question.question_text}
            {question.is_required && <span className="text-red-600 ml-1">*</span>}
          </Label>

          {question.question_type === "text" && (
            <Textarea
              placeholder="Type your answer here"
              value={answers[question.id] || ""}
              onChange={(e) => updateAnswer(question.id, e.target.value)}
              rows={4}
              required={question.is_required}
            />
          )}

          {question.question_type === "multiple_choice" && question.options && (
            <RadioGroup value={answers[question.id] || ""} onValueChange={(value) => updateAnswer(question.id, value)}>
              <div className="space-y-3">
                {question.options.map((option, optIndex) => (
                  <div key={optIndex} className="flex items-center space-x-2">
                    <RadioGroupItem value={option} id={`q${question.id}-opt${optIndex}`} />
                    <Label htmlFor={`q${question.id}-opt${optIndex}`} className="font-normal cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          )}

          {question.question_type === "rating" && (
            <RadioGroup value={answers[question.id] || ""} onValueChange={(value) => updateAnswer(question.id, value)}>
              <div className="flex gap-4">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <div key={rating} className="flex flex-col items-center">
                    <RadioGroupItem value={rating.toString()} id={`q${question.id}-rating${rating}`} />
                    <Label htmlFor={`q${question.id}-rating${rating}`} className="mt-2 cursor-pointer">
                      {rating}
                    </Label>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-sm text-slate-600 mt-2">
                <span>Poor</span>
                <span>Excellent</span>
              </div>
            </RadioGroup>
          )}

          {question.question_type === "yes_no" && (
            <RadioGroup value={answers[question.id] || ""} onValueChange={(value) => updateAnswer(question.id, value)}>
              <div className="flex gap-6">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Yes" id={`q${question.id}-yes`} />
                  <Label htmlFor={`q${question.id}-yes`} className="font-normal cursor-pointer">
                    Yes
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="No" id={`q${question.id}-no`} />
                  <Label htmlFor={`q${question.id}-no`} className="font-normal cursor-pointer">
                    No
                  </Label>
                </div>
              </div>
            </RadioGroup>
          )}
        </Card>
      ))}

      <Button type="submit" disabled={submitting} size="lg" className="w-full">
        {submitting ? "Submitting..." : "Submit Survey"}
      </Button>
    </form>
  )
}
