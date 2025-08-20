import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, Download, Share2, Filter, Grid3X3, List, Calendar, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useNavigate, useLocation } from "react-router-dom"
import { ThemeToggle } from "@/components/theme-toggle"
import { Notifications } from "@/components/notifications"
import { useToast } from "@/hooks/use-toast"
import macetLogo from "@/assets/macet-logo.png"
import routinesData from "@/data/routines.json"
import jsPDF from "jspdf"
import html2canvas from "html2canvas"

interface RoutineEntry {
  day: string
  periods: string[]
}

interface CourseParams {
  course: string
  branch: string
  semester: string
  section?: string
}

const timeSlots = [
  "9:00-10:00",
  "10:00-11:00", 
  "11:00-12:00",
  "12:00-13:00",
  "13:00-14:00",
  "14:00-15:00",
  "15:00-16:00",
  "16:00-17:00"
]

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

export default function RoutinePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { toast } = useToast()
  const [params, setParams] = useState<CourseParams | null>(null)
  const [routine, setRoutine] = useState<RoutineEntry[]>([])
  const [selectedDay, setSelectedDay] = useState<string>("all")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search)
    const course = searchParams.get("course")
    const branch = searchParams.get("branch") 
    const semester = searchParams.get("semester")
    const section = searchParams.get("section")

    if (course && branch && semester) {
      setParams({ course, branch, semester, section: section || undefined })
      loadRoutine(course, branch, semester)
    } else {
      navigate("/")
    }
  }, [location.search, navigate])

  const loadRoutine = (course: string, branch: string, semester: string) => {
    try {
      const courseData = routinesData[course as keyof typeof routinesData]
      const branchData = courseData?.[branch as keyof typeof courseData]
      const semesterData = branchData?.semesters?.[semester as keyof typeof branchData.semesters]
      
      if (semesterData?.routine) {
        setRoutine(semesterData.routine)
      } else {
        setRoutine([])
        toast({
          title: "No routine found",
          description: "Routine for this combination is not available yet.",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error("Error loading routine:", error)
      setRoutine([])
      toast({
        title: "Error loading routine",
        description: "Please try again later.",
        variant: "destructive"
      })
    }
  }

  const exportToPDF = async () => {
    try {
      const element = document.getElementById("routine-table")
      if (!element) return

      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: "#ffffff"
      })
      
      const imgData = canvas.toDataURL("image/png")
      const pdf = new jsPDF("l", "mm", "a4")
      
      // Add header
      pdf.setFontSize(18)
      pdf.text("MAULANA AZAD COLLEGE OF ENGINEERING & TECHNOLOGY", 20, 20)
      pdf.setFontSize(14)
      pdf.text(`${params?.course?.toUpperCase()} - ${params?.branch} - Semester ${params?.semester}`, 20, 30)
      if (params?.section) {
        pdf.text(`Section: ${params.section}`, 20, 35)
      }
      
      // Add routine table
      const imgWidth = 250
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      pdf.addImage(imgData, "PNG", 20, 45, imgWidth, imgHeight)
      
      // Add footer
      pdf.setFontSize(10)
      pdf.text(`Generated on: ${new Date().toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "long", 
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })} IST`, 20, pdf.internal.pageSize.height - 10)
      
      pdf.save(`MACET_${params?.course}_${params?.branch}_Sem${params?.semester}_Routine.pdf`)
      
      toast({
        title: "PDF Downloaded",
        description: "Routine has been exported as PDF successfully."
      })
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Unable to generate PDF. Please try again.",
        variant: "destructive"
      })
    }
  }

  const shareRoutine = async () => {
    const url = window.location.href
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `MACET ${params?.course?.toUpperCase()} Routine`,
          text: `Check out the routine for ${params?.branch} Semester ${params?.semester}`,
          url: url
        })
      } catch (error) {
        copyToClipboard(url)
      }
    } else {
      copyToClipboard(url)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Link copied",
        description: "Routine link has been copied to clipboard."
      })
    })
  }

  const getPeriodType = (subject: string) => {
    if (subject === "LUNCH") return "lunch"
    if (subject === "Free") return "free"
    if (subject.toLowerCase().includes("lab")) return "lab"
    return "theory"
  }

  const getPeriodBadge = (subject: string) => {
    const type = getPeriodType(subject)
    switch (type) {
      case "lunch":
        return <Badge variant="outline" className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">Lunch</Badge>
      case "free":
        return <Badge variant="secondary">Free</Badge>
      case "lab":
        return <Badge variant="default" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">Lab</Badge>
      default:
        return <Badge variant="outline">Theory</Badge>
    }
  }

  const filteredRoutine = selectedDay === "all" 
    ? routine 
    : routine.filter(entry => entry.day === selectedDay)

  if (!params) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => navigate("/")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              
              <img 
                src={macetLogo} 
                alt="MACET Logo" 
                className="h-10 w-10 rounded-full object-cover"
              />
              
              <div>
                <h1 className="font-bold text-primary">MACET</h1>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <span>{params.course?.toUpperCase()}</span>
                  <span>•</span>
                  <span>{params.branch}</span>
                  <span>•</span>
                  <span>Sem {params.semester}</span>
                  {params.section && (
                    <>
                      <span>•</span>
                      <span>Sec {params.section}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Select value={selectedDay} onValueChange={setSelectedDay}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Days</SelectItem>
                  {days.map(day => (
                    <SelectItem key={day} value={day}>{day}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button variant="outline" size="icon" onClick={shareRoutine}>
                <Share2 className="h-4 w-4" />
              </Button>
              
              <Button variant="outline" size="icon" onClick={exportToPDF}>
                <Download className="h-4 w-4" />
              </Button>
              
              <Notifications />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {routine.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">No Routine Available</h2>
            <p className="text-muted-foreground mb-6">
              The routine for {params.branch} Semester {params.semester} is not published yet.
            </p>
            <Button onClick={() => navigate("/")} variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* View Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold">Class Routine</h1>
                <p className="text-muted-foreground">
                  {params.course?.toUpperCase()} {params.branch} - Semester {params.semester}
                  {params.section && ` - Section ${params.section}`}
                </p>
              </div>
              
              <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as "grid" | "list")}>
                <TabsList>
                  <TabsTrigger value="grid">
                    <Grid3X3 className="h-4 w-4 mr-2" />
                    Grid
                  </TabsTrigger>
                  <TabsTrigger value="list">
                    <List className="h-4 w-4 mr-2" />
                    List
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* Routine Display */}
            <div id="routine-table">
              {viewMode === "grid" ? (
                <Card>
                  <CardContent className="p-6">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr>
                            <th className="border border-border p-3 bg-muted text-left font-semibold">
                              Time
                            </th>
                            {filteredRoutine.map((entry) => (
                              <th key={entry.day} className="border border-border p-3 bg-muted text-center font-semibold min-w-[140px]">
                                {entry.day}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {timeSlots.map((time, index) => (
                            <tr key={time}>
                              <td className="border border-border p-3 bg-muted/50 font-medium">
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4" />
                                  {time}
                                </div>
                              </td>
                              {filteredRoutine.map((entry) => {
                                const subject = entry.periods[index] || "Free"
                                const type = getPeriodType(subject)
                                
                                return (
                                  <td 
                                    key={`${entry.day}-${index}`} 
                                    className={`border border-border p-3 text-center ${
                                      type === "lunch" ? "bg-orange-50 dark:bg-orange-950" :
                                      type === "lab" ? "bg-blue-50 dark:bg-blue-950" :
                                      type === "free" ? "bg-gray-50 dark:bg-gray-950" :
                                      "bg-background"
                                    }`}
                                  >
                                    <div className="space-y-1">
                                      <div className="font-medium text-sm">
                                        {subject}
                                      </div>
                                      {getPeriodBadge(subject)}
                                    </div>
                                  </td>
                                )
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {filteredRoutine.map((entry) => (
                    <Card key={entry.day}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Calendar className="h-5 w-5" />
                          {entry.day}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                          {entry.periods.map((subject, index) => (
                            <div 
                              key={index}
                              className={`p-3 rounded-lg border ${
                                getPeriodType(subject) === "lunch" ? "bg-orange-50 border-orange-200 dark:bg-orange-950 dark:border-orange-800" :
                                getPeriodType(subject) === "lab" ? "bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800" :
                                getPeriodType(subject) === "free" ? "bg-gray-50 border-gray-200 dark:bg-gray-950 dark:border-gray-800" :
                                "bg-card border-border"
                              }`}
                            >
                              <div className="space-y-1">
                                <div className="text-xs text-muted-foreground font-medium">
                                  {timeSlots[index]}
                                </div>
                                <div className="font-medium text-sm">{subject}</div>
                                {getPeriodBadge(subject)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Legend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Legend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">Theory</Badge>
                    <span className="text-sm text-muted-foreground">Theory Classes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="default" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">Lab</Badge>
                    <span className="text-sm text-muted-foreground">Laboratory Sessions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">Lunch</Badge>
                    <span className="text-sm text-muted-foreground">Lunch Break</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Free</Badge>
                    <span className="text-sm text-muted-foreground">Free Period</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </main>
    </div>
  )
}