"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User, AuditLog } from "@/types/user"

interface AuthContextType {
  user: User | null
  auditLogs: AuditLog[]
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
  isAuthenticated: boolean
  logAction: (
    action: AuditLog["action"],
    entityType: AuditLog["entityType"],
    entityId: string | undefined,
    details: string,
    previousValue?: any,
    newValue?: any,
  ) => void
}

// Update the DEMO_USERS array to be your pre-defined list of authorized users
// Only users in this list will be able to log in

// Sample users for demo purposes
const AUTHORIZED_USERS: User[] = [
  {
    id: "1",
    username: "john.doe",
    fullName: "John Doe",
    birthYear: "1980",
    role: "admin",
  },
  {
    id: "2",
    username: "jane.smith",
    fullName: "Jane Smith",
    birthYear: "1985",
    role: "editor",
  },
  {
    id: "3",
    username: "bob.johnson",
    fullName: "Bob Johnson",
    birthYear: "1990",
    role: "viewer",
  },
  // Add all your authorized users here
  // {
  //   id: "4",
  //   username: "alex.brown",
  //   fullName: "Alex Brown",
  //   birthYear: "1988",
  //   role: "editor",
  // },
]

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Load user from localStorage on initial render
  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser")
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser)
      setUser(parsedUser)
      setIsAuthenticated(true)
    }

    // Load audit logs from localStorage
    const storedLogs = localStorage.getItem("auditLogs")
    if (storedLogs) {
      setAuditLogs(JSON.parse(storedLogs))
    }
  }, [])

  // Then update the login function to use AUTHORIZED_USERS instead of DEMO_USERS
  const login = async (username: string, password: string): Promise<boolean> => {
    // In a real app, this would be an API call to validate credentials
    const foundUser = AUTHORIZED_USERS.find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.birthYear === password,
    )

    if (foundUser) {
      const updatedUser = {
        ...foundUser,
        lastLogin: new Date().toISOString(),
      }

      setUser(updatedUser)
      setIsAuthenticated(true)
      localStorage.setItem("currentUser", JSON.stringify(updatedUser))

      // Log the login action
      logAction("login", "user", updatedUser.id, `User ${updatedUser.username} logged in`)

      return true
    }

    return false
  }

  const logout = () => {
    if (user) {
      logAction("logout", "user", user.id, `User ${user.username} logged out`)
    }

    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem("currentUser")
  }

  const logAction = (
    action: AuditLog["action"],
    entityType: AuditLog["entityType"],
    entityId: string | undefined,
    details: string,
    previousValue?: any,
    newValue?: any,
  ) => {
    if (!user && action !== "login") {
      console.warn("Attempted to log action without authenticated user")
      return
    }

    const newLog: AuditLog = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      userId: user?.id || "system",
      username: user?.username || "system",
      action,
      entityType,
      entityId,
      details,
      previousValue,
      newValue,
    }

    const updatedLogs = [...auditLogs, newLog]
    setAuditLogs(updatedLogs)
    localStorage.setItem("auditLogs", JSON.stringify(updatedLogs))
  }

  return (
    <AuthContext.Provider value={{ user, auditLogs, login, logout, isAuthenticated, logAction }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
