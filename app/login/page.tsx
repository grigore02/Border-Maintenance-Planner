"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

export default function LoginPage() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { login, isAuthenticated } = useAuth()
  const router = useRouter()

  if (isAuthenticated) {
    router.push("/")
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      if (!username.includes(".") || username.split(".").length !== 2) {
        setError("Username must be in the format name.lastname")
        setIsLoading(false)
        return
      }

      if (!/^\d{4}$/.test(password)) {
        setError("Password must be a 4-digit birth year")
        setIsLoading(false)
        return
      }

      const success = await login(username, password)

      if (success) {
        router.push("/")
      } else {
        setError("Invalid username or password")
      }
    } catch (err) {
      setError("An error occurred during login")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 px-4 md:px-6">
          <CardTitle className="text-xl md:text-2xl font-bold text-center">Border Sign Maintenance</CardTitle>
          <CardDescription className="text-center text-sm">Enter your credentials to access the system</CardDescription>
        </CardHeader>
        <CardContent className="px-4 md:px-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm">
                Username
              </Label>
              <Input
                id="username"
                placeholder="name.lastname"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="text-base"
              />
              <p className="text-xs text-muted-foreground">Format: name.lastname</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Birth year (YYYY)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="text-base"
              />
              <p className="text-xs text-muted-foreground">Your 4-digit birth year</p>
            </div>

            <Button type="submit" className="w-full h-11" disabled={isLoading}>
              {isLoading ? "Logging in..." : "Login"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col px-4 md:px-6">
          <p className="text-xs text-center text-muted-foreground mt-2">
            Demo accounts: john.doe (1980), jane.smith (1985), bob.johnson (1990)
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
