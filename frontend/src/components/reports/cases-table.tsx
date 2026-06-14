"use client"
import React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ArrowUpDown,
  Phone,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from "lucide-react"

import { getCases } from "@/services/api"
import { useEffect } from "react"

const getStatusStyle = (status: string) => {
  switch (status) {
    case "Resolved":
      return "bg-[var(--success)]/20 text-[var(--success)] border-[var(--success)]/30"
    case "Escalated":
      return "bg-[var(--danger)]/20 text-[var(--danger)] border-[var(--danger)]/30"
    case "In Progress":
      return "bg-[var(--saffron)]/20 text-[var(--saffron)] border-[var(--saffron)]/30"
    case "Closed":
      return "bg-muted text-muted-foreground border-border"
    default:
      return "bg-muted text-muted-foreground border-border"
  }
}

const getEmotionStyle = (emotion: string) => {
  switch (emotion) {
    case "Calm":
      return "text-[var(--success)]"
    case "Anxious":
      return "text-[var(--warning)]"
    case "Distressed":
      return "text-[var(--saffron)]"
    case "Critical":
      return "text-[var(--danger)]"
    default:
      return "text-muted-foreground"
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "Resolved":
      return <CheckCircle2 className="w-3 h-3" />
    case "Escalated":
      return <AlertTriangle className="w-3 h-3" />
    case "In Progress":
      return <Clock className="w-3 h-3" />
    default:
      return null
  }
}

export function CasesTable() {
  const [currentPage, setCurrentPage] = useState(1)
  const [casesData, setCasesData] = useState([] as any[])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCases({ limit: 100 })
      .then((data: any) => {
        setCasesData(data || [])
        setLoading(false)
      })
      .catch((err: any) => {
        console.error(err)
        setLoading(false)
      })
  }, [])

  const itemsPerPage = 8
  const totalPages = Math.max(1, Math.ceil(casesData.length / itemsPerPage))

  const paginatedData = casesData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  return (
    <Card className="bg-[var(--glass)] backdrop-blur-xl border-[var(--glass-border)]">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-lg font-semibold text-foreground">
          Recent Cases
        </CardTitle>
        <Button
          variant="outline"
          size="sm"
          className="border-[var(--saffron)]/30 text-[var(--saffron)] hover:bg-[var(--saffron)]/10"
        >
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                <TableHead className="text-foreground font-semibold">
                  <div className="flex items-center gap-1 cursor-pointer hover:text-[var(--saffron)]">
                    Case ID <ArrowUpDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead className="text-foreground font-semibold">
                  <div className="flex items-center gap-1 cursor-pointer hover:text-[var(--saffron)]">
                    Timestamp <ArrowUpDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead className="text-foreground font-semibold">Caller</TableHead>
                <TableHead className="text-foreground font-semibold">Language</TableHead>
                <TableHead className="text-foreground font-semibold">Intent</TableHead>
                <TableHead className="text-foreground font-semibold">Emotion</TableHead>
                <TableHead className="text-foreground font-semibold">
                  <div className="flex items-center gap-1 cursor-pointer hover:text-[var(--saffron)]">
                    Response <ArrowUpDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead className="text-foreground font-semibold">District</TableHead>
                <TableHead className="text-foreground font-semibold">AI %</TableHead>
                <TableHead className="text-foreground font-semibold">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">Loading cases...</TableCell>
                </TableRow>
              ) : paginatedData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">No cases found in database.</TableCell>
                </TableRow>
              ) : paginatedData.map((caseItem: any) => (
                <TableRow
                  key={caseItem.id}
                  className="hover:bg-secondary/30 transition-colors"
                >
                  <TableCell className="font-mono text-sm text-[var(--saffron)]">
                    {caseItem.id.substring(0, 8)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(caseItem.created_at).toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell className="text-sm">
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-muted-foreground" />
                      {caseItem.caller_phone}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm uppercase">{caseItem.language_detected || '—'}</TableCell>
                  <TableCell className="text-sm uppercase">{caseItem.intent_type || '—'}</TableCell>
                  <TableCell className={`text-sm font-medium ${getEmotionStyle(caseItem.emotion_level)} uppercase`}>
                    {caseItem.emotion_level || '—'}
                  </TableCell>
                  <TableCell className="text-sm font-mono">
                    <div
                      className={`text-sm font-medium ${
                        caseItem.priority === 'critical'
                          ? "text-[var(--danger)]"
                          : caseItem.priority === 'high'
                          ? "text-[var(--saffron)]"
                          : "text-[var(--warning)]"
                      }`}
                    >
                      {caseItem.priority?.toUpperCase()}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{caseItem.location_area || caseItem.location_city || '—'}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`flex items-center gap-1 w-fit`}
                    >
                      {caseItem.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, casesData.length)} of{" "}
            {casesData.length} cases
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p: number) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="border-border"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentPage(page)}
                className={
                  currentPage === page
                    ? "bg-[var(--saffron)] text-[var(--primary-foreground)]"
                    : "border-border"
                }
              >
                {page}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p: number) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="border-border"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
