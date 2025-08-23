import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, Download, Share2, Filter, Grid3X3, List, Calendar, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useNavigate, useLocation } from "react-router-dom"
import { ThemeToggle } from "@/components/theme-toggle"
import { Notifications } from "@/components/notifications"
import { useToast } from "@/components/ui/use-toast"
import macetLogo from "@/assets/macet-logo.png"
import routinesData from "@/data/routines.json"
import jsPDF from "jspdf"
import html2canvas from "html2canvas"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { AnimatePresence } from "framer-motion"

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

// College timing fixed for dummy data: 9:00 AM to 3:00 PM
const timeSlots = [
  "9:00-10:00",
  "10:00-11:00",
  "11:00-12:00",
  "12:00-13:00",
  "13:00-14:00",
  "14:00-15:00"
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
      // Create a new jsPDF instance in portrait mode for better text layout
      const pdf = new jsPDF("p", "mm", "a4");
      
      // Add header
      pdf.setFontSize(18);
      pdf.setTextColor(0, 0, 0);
      pdf.setFont("helvetica", "bold");
      pdf.text("MAULANA AZAD COLLEGE OF ENGINEERING & TECHNOLOGY", 105, 20, { align: "center" });
      
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "normal");
      pdf.text(`${params?.course?.toUpperCase()} - ${params?.branch} - Semester ${params?.semester}`, 105, 30, { align: "center" });
      
      if (params?.section) {
        pdf.text(`Section: ${params.section}`, 105, 37, { align: "center" });
      }
      
      // Add title
      pdf.setFontSize(16);
      pdf.setFont("helvetica", "bold");
      pdf.text("Class Routine", 105, 47, { align: "center" });
      
      // Add table for the complete routine
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      
      // Table configuration
      const pageWidth = pdf.internal.pageSize.width;
      const tableStartY = 55;
      const rowHeight = 12;
      const dayColumnWidth = 25;
      const periodColumnWidth = (pageWidth - 20 - dayColumnWidth) / timeSlots.length;
      
      // Draw table header
      pdf.setFillColor(240, 240, 240);
      pdf.rect(10, tableStartY, dayColumnWidth, rowHeight, 'F');
      pdf.rect(10 + dayColumnWidth, tableStartY, pageWidth - 20 - dayColumnWidth, rowHeight, 'F');
      
      pdf.setFont("helvetica", "bold");
      pdf.text("Time", 12, tableStartY + 7);
      
      let currentX = 12 + dayColumnWidth;
      timeSlots.forEach((slot, index) => {
        pdf.text(slot, currentX, tableStartY + 7);
        currentX += periodColumnWidth;
      });
      
      // Draw table rows
      pdf.setFont("helvetica", "normal");
      let currentY = tableStartY + rowHeight;
      
      // Filter routine to show all days (not just the selected day)
      const displayRoutine = routine;
      
      displayRoutine.forEach((entry, entryIndex) => {
        // Draw day cell
        pdf.setFillColor(245, 245, 245);
        pdf.rect(10, currentY, dayColumnWidth, rowHeight, 'F');
        pdf.setFont("helvetica", "bold");
        pdf.text(entry.day, 12, currentY + 7);
        
        // Draw period cells
        pdf.setFont("helvetica", "normal");
        currentX = 12 + dayColumnWidth;
        
        entry.periods.forEach((period, periodIndex) => {
          // Add cell border
          pdf.rect(10 + dayColumnWidth + (periodIndex * periodColumnWidth), currentY, periodColumnWidth, rowHeight);
          
          // Add text with wrapping
          const textLines = pdf.splitTextToSize(period, periodColumnWidth - 4);
          let lineY = currentY + 6;
          
          textLines.forEach((line: string) => {
            if (lineY <= currentY + rowHeight - 2) {
              pdf.text(line, 10 + dayColumnWidth + (periodIndex * periodColumnWidth) + 2, lineY);
              lineY += 4;
            }
          });
          
          currentX += periodColumnWidth;
        });
        
        currentY += rowHeight;
        
        // Add a new page if needed
        if (currentY > pdf.internal.pageSize.height - 30 && entryIndex < displayRoutine.length - 1) {
          pdf.addPage();
          currentY = 20;
        }
      });
      
      // Add footer
      const finalY = currentY + 10;
      if (finalY > pdf.internal.pageSize.height - 20) {
        pdf.addPage();
      }
      
      const footerY = pdf.internal.pageSize.height - 15;
      pdf.setFontSize(8);
      pdf.setTextColor(100, 100, 100);
      pdf.text(`Generated on: ${new Date().toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "long", 
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })} IST`, 105, footerY, { align: "center" });
      
      // Save the PDF
      pdf.save(`MACET_${params?.course}_${params?.branch}_Sem${params?.semester}${params?.section ? `_Sec${params?.section}` : ''}_Routine.pdf`);
      
      toast({
        title: "PDF Downloaded",
        description: "Complete routine has been exported as PDF successfully."
      });
    } catch (error) {
      console.error("PDF export error:", error);
      toast({
        title: "Export failed",
        description: "Unable to generate PDF. Please try again.",
        variant: "destructive"
      });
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

  // Filter routine based on selected day
  const filteredRoutine = selectedDay === "all" 
    ? routine 
    : routine.filter(entry => entry.day.toLowerCase() === selectedDay.toLowerCase())

  if (!params) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-primary/5">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => navigate("/")}
                className="h-8 w-8"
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
                <div className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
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
            
            <div className="flex flex-wrap items-center gap-2">
              <Select value={selectedDay} onValueChange={setSelectedDay}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Days</SelectItem>
                  {days.map(day => (
                    <SelectItem key={day} value={day}>{day}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button variant="outline" size="icon" onClick={shareRoutine} className="h-8 w-8">
                <Share2 className="h-4 w-4" />
              </Button>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="icon" className="h-8 w-8">
                    <Download className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Confirm download?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Do you want to download the routine PDF for {params?.course?.toUpperCase()} {params?.branch} - Semester {params?.semester}{params?.section ? ` - Section ${params.section}` : ""}?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={exportToPDF}>Download</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              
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
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">Class Routine</h1>
                <p className="text-muted-foreground">
                  {params.course?.toUpperCase()} {params.branch} - Semester {params.semester}
                  {params.section && ` - Section ${params.section}`}
                </p>
              </div>
              
              <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as "grid" | "list")}>
                <TabsList>
                  <TabsTrigger value="grid" className="flex items-center">
                    <Grid3X3 className="h-4 w-4 mr-2" />
                    Grid
                  </TabsTrigger>
                  <TabsTrigger value="list" className="flex items-center">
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
                  <CardContent className="p-4 md:p-6">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr>
                            <th className="border border-border p-2 md:p-3 bg-muted text-left font-semibold text-sm md:text-base">
                              Time
                            </th>
                            {filteredRoutine.map((entry) => (
                              <th key={entry.day} className="border border-border p-2 md:p-3 bg-muted text-center font-semibold min-w-[100px] md:min-w-[140px]">
                                {entry.day}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {timeSlots.map((time, index) => (
                            <tr key={time}>
                              <td className="border border-border p-2 md:p-3 bg-muted/50 font-medium text-sm">
                                <div className="flex items-center gap-1 md:gap-2">
                                  <Clock className="h-3 w-3 md:h-4 md:w-4" />
                                  <span className="text-xs md:text-sm">{time}</span>
                                </div>
                              </td>
                              {filteredRoutine.map((entry) => {
                                const subject = entry.periods[index] || "Free"
                                const type = getPeriodType(subject)
                                
                                return (
                                  <td 
                                    key={`${entry.day}-${index}`} 
                                    className={`border border-border p-2 md:p-3 text-center ${
                                      type === "lunch" ? "bg-orange-50 dark:bg-orange-950" :
                                      type === "lab" ? "bg-blue-50 dark:bg-blue-950" :
                                      type === "free" ? "bg-gray-50 dark:bg-gray-950" :
                                      "bg-background"
                                    }`}
                                  >
                                    <div className="space-y-1">
                                      <div className="font-medium text-xs md:text-sm">
                                        {subject}
                                      </div>
                                      <div className="scale-75 md:scale-100 origin-center">
                                        {getPeriodBadge(subject)}
                                      </div>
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
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-lg">
                          <Calendar className="h-5 w-5" />
                          {entry.day}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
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
                                <div className="scale-90 origin-center">
                                  {getPeriodBadge(subject)}
                                </div>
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
              <CardHeader className="pb-3">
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