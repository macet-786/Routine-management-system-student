import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { GraduationCap, BookOpen, Users, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ThemeToggle } from "@/components/theme-toggle"
import { Notifications } from "@/components/notifications"
import { useNavigate } from "react-router-dom"
import macetLogo from "@/assets/macet-logo.png"
import coursesData from "@/data/courses.json"

interface CourseSelection {
  course: string
  branch: string
  semester: string
  section?: string
}

export default function HomePage() {
  const navigate = useNavigate()
  const [selection, setSelection] = useState<CourseSelection>({
    course: "",
    branch: "",
    semester: "",
    section: ""
  })
  
  const [savedSelection, setSavedSelection] = useState<CourseSelection | null>(null)
  const [rememberChoice, setRememberChoice] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem("macet-selection")
    if (saved) {
      setSavedSelection(JSON.parse(saved))
    }
  }, [])

  const handleSelectionChange = (field: keyof CourseSelection, value: string) => {
    setSelection(prev => {
      const updated = { ...prev, [field]: value }
      
      // Reset dependent fields when parent changes
      if (field === "course") {
        updated.branch = ""
        updated.semester = ""
        updated.section = ""
      } else if (field === "branch") {
        updated.semester = ""
        updated.section = ""
      }
      
      return updated
    })
  }

  const viewRoutine = () => {
    if (rememberChoice) {
      localStorage.setItem("macet-selection", JSON.stringify(selection))
    }
    
    const params = new URLSearchParams({
      course: selection.course,
      branch: selection.branch,
      semester: selection.semester,
      ...(selection.section && { section: selection.section })
    })
    
    navigate(`/routine?${params.toString()}`)
  }

  const useSavedChoice = () => {
    if (savedSelection) {
      setSelection(savedSelection)
    }
  }

  const isSelectionComplete = selection.course && selection.branch && selection.semester

  const availableBranches = selection.course ? 
    Object.entries(coursesData[selection.course as keyof typeof coursesData]?.branches || {}) : []

  const availableSemesters = selection.course ? 
    Array.from({ length: coursesData[selection.course as keyof typeof coursesData]?.duration || 0 }, (_, i) => i + 1) : []

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img 
                src={macetLogo} 
                alt="MACET Logo" 
                className="h-10 w-10 rounded-full object-cover"
              />
              <div>
                <h1 className="text-lg md:text-xl font-bold text-primary">MACET</h1>
                <p className="text-xs md:text-sm text-muted-foreground">Student Portal</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Notifications />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8 md:mb-12"
        >
          <div className="flex flex-col items-center justify-center gap-4 mb-6">
            <img 
              src={macetLogo} 
              alt="MACET Logo" 
              className="h-16 w-16 md:h-20 md:w-20 rounded-full object-cover"
            />
            <div className="text-center">
              <h1 className="text-2xl md:text-3xl font-bold text-primary">
                MAULANA AZAD COLLEGE
              </h1>
              <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                OF ENGINEERING & TECHNOLOGY
              </h2>
              <p className="text-base md:text-lg text-muted-foreground mt-1">Neora, Patna</p>
            </div>
          </div>
          
          <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto mb-6 md:mb-8">
            Your one-stop destination for academic schedules, routines, and updates.
            Select your course details to view your personalized timetable.
          </p>
        </motion.div>

        {/* Course Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          <Card className="p-4 md:p-6 lg:p-8">
            <CardHeader className="text-center pb-4 md:pb-6">
              <CardTitle className="text-xl md:text-2xl">Select Your Course Details</CardTitle>
              <CardDescription>
                Choose your course, branch, and semester to access your routine
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-4 md:space-y-6">
              {savedSelection && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 bg-accent/50 rounded-lg border border-accent"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-medium">Previously selected:</p>
                      <p className="text-sm text-muted-foreground">
                        {savedSelection.course} • {savedSelection.branch} • Semester {savedSelection.semester}
                        {savedSelection.section && ` • Section ${savedSelection.section}`}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={useSavedChoice} className="whitespace-nowrap">
                      Use Saved
                    </Button>
                  </div>
                </motion.div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                {/* Course Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Course</label>
                  <Select 
                    value={selection.course} 
                    onValueChange={(value) => handleSelectionChange("course", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Course" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="btech">B.Tech</SelectItem>
                      <SelectItem value="diploma">Diploma</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Branch Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Branch</label>
                  <Select 
                    value={selection.branch} 
                    onValueChange={(value) => handleSelectionChange("branch", value)}
                    disabled={!selection.course}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableBranches.map(([code, data]) => (
                        <SelectItem key={code} value={code}>
                          {data.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Semester Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Semester</label>
                  <Select 
                    value={selection.semester} 
                    onValueChange={(value) => handleSelectionChange("semester", value)}
                    disabled={!selection.branch}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Semester" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSemesters.map((sem) => (
                        <SelectItem key={sem} value={sem.toString()}>
                          Semester {sem}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Section Selection (Optional) */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Section (Optional)</label>
                  <Select 
                    value={selection.section} 
                    onValueChange={(value) => handleSelectionChange("section", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Section" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">Section A</SelectItem>
                      <SelectItem value="B">Section B</SelectItem>
                      <SelectItem value="C">Section C</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberChoice}
                  onChange={(e) => setRememberChoice(e.target.checked)}
                  className="rounded border-border"
                />
                <label htmlFor="remember" className="text-sm text-muted-foreground">
                  Remember my choice for next time
                </label>
              </div>

              <Button 
                onClick={viewRoutine}
                disabled={!isSelectionComplete}
                className="w-full md:w-auto md:ml-auto"
                size="lg"
              >
                View Routine
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 md:mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-4xl mx-auto"
        >
          <Card className="text-center">
            <CardContent className="p-4 md:p-6">
              <GraduationCap className="h-8 w-8 md:h-12 md:w-12 text-primary mx-auto mb-3 md:mb-4" />
              <h3 className="text-base md:text-lg font-semibold mb-1 md:mb-2">Academic Excellence</h3>
              <p className="text-muted-foreground text-xs md:text-sm">
                Quality education in engineering and technology
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-4 md:p-6">
              <BookOpen className="h-8 w-8 md:h-12 md:w-12 text-primary mx-auto mb-3 md:mb-4" />
              <h3 className="text-base md:text-lg font-semibold mb-1 md:mb-2">Comprehensive Curriculum</h3>
              <p className="text-muted-foreground text-xs md:text-sm">
                Industry-aligned courses across multiple disciplines
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-4 md:p-6">
              <Users className="h-8 w-8 md:h-12 md:w-12 text-primary mx-auto mb-3 md:mb-4" />
              <h3 className="text-base md:text-lg font-semibold mb-1 md:mb-2">Expert Faculty</h3>
              <p className="text-muted-foreground text-xs md:text-sm">
                Experienced professors guiding your academic journey
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}
