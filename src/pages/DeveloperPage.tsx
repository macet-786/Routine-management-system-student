import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/theme-toggle"
import { ArrowLeft, Linkedin, Phone } from "lucide-react"
import profileImage from "@/assets/developer/profile.png"
import { motion } from "framer-motion"

export default function DeveloperPage() {
  const navigate = useNavigate()

  const developerInfo = {
    name: "Syed Imran Hassan",
    degree: "B.Tech CSE",
    graduationYear: "2024",
    title: "Full-Stack Software Developer",
    linkedin: "https://www.linkedin.com/in/syed-imran-hassan/",
    phone: "+91 9546447346"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => navigate(-1)}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="text-xl font-bold text-primary">Developer</h1>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="overflow-hidden shadow-xl backdrop-blur-lg bg-white/30 dark:bg-card/30 border border-white/20 dark:border-gray-800/50 rounded-2xl relative">
              {/* Glassmorphism effect layers */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent dark:from-white/5 dark:to-transparent"></div>
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.05)_0%,rgba(0,0,0,0)_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.05)_0%,rgba(0,0,0,0)_70%)]"></div>
              
              <div className="relative z-10">
                <CardHeader className="text-center">
                  <motion.div 
                    className="mx-auto mb-4 relative"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ 
                      type: "spring", 
                      stiffness: 260, 
                      damping: 20,
                      delay: 0.2
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-full blur-xl opacity-70"></div>
                    <img 
                      src={profileImage} 
                      alt={developerInfo.name}
                      className="w-32 h-32 rounded-full object-cover border-4 border-white dark:border-gray-800 shadow-2xl mx-auto relative z-10"
                    />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <CardTitle className="text-2xl">{developerInfo.name}</CardTitle>
                    <CardDescription className="text-lg">{developerInfo.title}</CardDescription>
                  </motion.div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <motion.div 
                    className="flex flex-wrap justify-center gap-2"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                  >
                    <Badge variant="secondary" className="px-3 py-1 text-sm bg-white/50 dark:bg-white/10 backdrop-blur-sm">{developerInfo.degree}</Badge>
                    <Badge variant="secondary" className="px-3 py-1 text-sm bg-white/50 dark:bg-white/10 backdrop-blur-sm">{developerInfo.graduationYear}</Badge>
                  </motion.div>
                  
                  <motion.div 
                    className="flex justify-center gap-4"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                  >
                    <Button asChild variant="outline" size="icon" className="rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 bg-white/50 dark:bg-white/10 backdrop-blur-sm border-white dark:border-gray-700">
                      <Link to={developerInfo.linkedin} target="_blank">
                        <Linkedin className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="icon" className="rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 bg-white/50 dark:bg-white/10 backdrop-blur-sm border-white dark:border-gray-700">
                      <Link to={`tel:${developerInfo.phone}`}>
                        <Phone className="h-4 w-4" />
                      </Link>
                    </Button>
                  </motion.div>
                  
                  <motion.div 
                    className="text-center text-muted-foreground"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                  >
                    <p>Passionate about creating beautiful and functional web applications</p>
                  </motion.div>
                </CardContent>
              </div>
            </Card>
          </motion.div>
          
          <motion.div 
            className="mt-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            <Button 
              onClick={() => navigate(-1)} 
              variant="outline" 
              className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 backdrop-blur-sm bg-white/50 dark:bg-white/10 border-white dark:border-gray-700"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </motion.div>
        </div>
      </main>
    </div>
  )
}