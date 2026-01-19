"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Clock, Mail, User } from "lucide-react"

interface Response {
  id: number
  respondent_name: string | null
  respondent_email: string | null
  submitted_at: string
  answers: Array<{
    question_text: string
    answer_text: string
    question_type: string
  }>
}

export function ResponsesList({ responses }: { responses: Response[] }) {
  if (responses.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No responses yet</h3>
          <p className="text-slate-600">Share your survey link to start collecting responses</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Accordion type="single" collapsible className="space-y-4">
        {responses.map((response) => (
          <AccordionItem key={response.id} value={response.id.toString()} className="border-none">
            <Card>
              <AccordionTrigger className="hover:no-underline px-6 py-4">
                <div className="flex items-center justify-between w-full pr-4">
                  <div className="flex items-center gap-4 text-left">
                    <Badge variant="secondary">#{response.id}</Badge>
                    <div className="flex flex-col gap-1">
                      {response.respondent_name && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-slate-500" />
                          <span className="font-medium">{response.respondent_name}</span>
                        </div>
                      )}
                      {response.respondent_email && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-slate-500" />
                          <span className="text-sm text-slate-600">{response.respondent_email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock className="h-4 w-4" />
                    {new Date(response.submitted_at).toLocaleString()}
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4">
                <div className="space-y-4 pt-4 border-t">
                  {response.answers?.map((answer, index) => (
                    <div key={index} className="space-y-2">
                      <p className="font-semibold text-slate-900">{answer.question_text}</p>
                      <p className="text-slate-700 bg-slate-50 p-3 rounded">{answer.answer_text || "No answer"}</p>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
