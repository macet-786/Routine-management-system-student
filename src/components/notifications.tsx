import { useState, useEffect } from "react"
import { 
  Bell, 
  Check, 
  Trash2, 
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import notificationsData from "@/data/notifications.json"
import { motion } from "framer-motion"

interface Notification {
  id: string
  title: string
  description: string
  date: string
  type: string
  scope: string[]
  read?: boolean
}

export function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [open, setOpen] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    // Load notifications from localStorage or use default data
    const saved = localStorage.getItem("macet-notifications")
    if (saved) {
      setNotifications(JSON.parse(saved))
    } else {
      const initialNotifications = notificationsData.map(notif => ({
        ...notif,
        read: false
      }))
      setNotifications(initialNotifications)
      localStorage.setItem("macet-notifications", JSON.stringify(initialNotifications))
    }
  }, [])

  const persist = (items: Notification[]) => {
    setNotifications(items)
    localStorage.setItem("macet-notifications", JSON.stringify(items))
  }

  const unreadCount = notifications.filter(n => !n.read).length

  const markAsRead = (id: string) => {
    const updated = notifications.map(notif =>
      notif.id === id ? { ...notif, read: true } : notif
    )
    persist(updated)
  }

  const deleteNotification = (id: string) => {
    const updated = notifications.filter(notif => notif.id !== id)
    persist(updated)
    toast({ title: "Notification removed" })
  }

  const clearAll = () => {
    persist([])
    toast({
      title: "All notifications cleared",
      description: "Your notification list is now empty."
    })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'exam': return 'destructive'
      case 'faculty': return 'default'
      case 'maintenance': return 'secondary'
      case 'holiday': return 'outline'
      case 'registration': return 'default'
      default: return 'default'
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent 
        side="right" 
        className="w-full sm:w-[540px] p-0 [&>button]:hidden"  // This hides the default close button
      >
        <div className="flex flex-col h-full">
          {/* Custom header with single improved close button */}
          <div className="flex items-center justify-between p-4 border-b">
            <SheetTitle className="flex items-center">
              Notifications
              {unreadCount > 0 && (
                <Badge
                  variant="destructive"
                  className="ml-2 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center"
                >
                  {unreadCount}
                </Badge>
              )}
            </SheetTitle>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setOpen(false)}
              className="h-8 w-8 rounded-full hover:bg-muted transition-colors duration-200"
            >
              <X className="h-5 w-5" />
              <span className="sr-only">Close notifications</span>
            </Button>
          </div>

          {/* Action buttons */}
          {notifications.length > 0 && (
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => persist(notifications.map(n => ({ ...n, read: true })))}
                    className="h-8 px-2 transition-all duration-200 hover:scale-105"
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Mark all read
                  </Button>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={clearAll}
                className="h-8 px-2 text-destructive transition-all duration-200 hover:scale-105"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Clear all
              </Button>
            </div>
          )}

          {/* Notifications list */}
          <ScrollArea className="flex-1 p-4">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center animate-in fade-in-50 duration-300">
                <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No notifications</h3>
                <p className="text-muted-foreground">
                  You're all caught up! 🎉
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {notifications.map((notification) => (
                  <motion.div
                    key={notification.id}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -80) deleteNotification(notification.id)
                    }}
                    whileDrag={{ scale: 0.98 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card
                      className={`transition-all duration-300 ${
                        !notification.read 
                          ? 'border-primary/50 bg-primary/5' 
                          : 'opacity-80'
                      }`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <h4 className={`font-medium leading-none transition-colors duration-200 ${
                                !notification.read ? 'text-foreground' : 'text-muted-foreground'
                              }`}>
                                {notification.title}
                              </h4>
                              {!notification.read && (
                                <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                              )}
                            </div>
                            
                            <p className="text-sm text-muted-foreground">
                              {notification.description}
                            </p>
                            
                            <div className="flex items-center gap-2">
                              <Badge variant={getTypeColor(notification.type)} className="text-xs transition-all duration-200">
                                {notification.type}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {formatDate(notification.date)}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1 shrink-0">
                            {!notification.read && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 transition-all duration-200 hover:scale-110"
                                onClick={() => markAsRead(notification.id)}
                                title="Mark as read"
                              >
                                <Check className="h-3 w-3" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive transition-all duration-200 hover:scale-110"
                              onClick={() => deleteNotification(notification.id)}
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  )
}