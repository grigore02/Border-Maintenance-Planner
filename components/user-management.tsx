"use client"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { UserPlus, UserX, Edit, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { User } from "@/types/user"

// This is a mock component since we're using hardcoded users
// In a real application, this would connect to a backend API
export default function UserManagement() {
  const { user } = useAuth()
  const [users, setUsers] = useState<User[]>([
    {
      id: "1",
      username: "john.doe",
      fullName: "John Doe",
      birthYear: "1980",
      role: "admin",
      lastLogin: new Date().toISOString(),
    },
    {
      id: "2",
      username: "jane.smith",
      fullName: "Jane Smith",
      birthYear: "1985",
      role: "editor",
      lastLogin: new Date().toISOString(),
    },
    {
      id: "3",
      username: "bob.johnson",
      fullName: "Bob Johnson",
      birthYear: "1990",
      role: "viewer",
    },
  ])

  const [newUser, setNewUser] = useState<Partial<User>>({
    role: "viewer",
  })
  const [error, setError] = useState("")

  // Check if current user is admin
  if (user?.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">
          You don't have permission to access user management. Please contact an administrator.
        </p>
      </div>
    )
  }

  const handleAddUser = () => {
    // Validate input
    if (!newUser.username || !newUser.fullName || !newUser.birthYear || !newUser.role) {
      setError("All fields are required")
      return
    }

    // Validate username format
    if (!newUser.username.includes(".") || newUser.username.split(".").length !== 2) {
      setError("Username must be in the format name.lastname")
      return
    }

    // Validate birth year
    if (!/^\d{4}$/.test(newUser.birthYear)) {
      setError("Birth year must be a 4-digit number")
      return
    }

    // Check if username already exists
    if (users.some((u) => u.username.toLowerCase() === newUser.username?.toLowerCase())) {
      setError("Username already exists")
      return
    }

    // Add new user
    const user: User = {
      id: Date.now().toString(),
      username: newUser.username,
      fullName: newUser.fullName,
      birthYear: newUser.birthYear,
      role: newUser.role as "admin" | "editor" | "viewer",
    }

    setUsers([...users, user])
    setNewUser({ role: "viewer" })
    setError("")

    // In a real app, you would save this to your backend
    alert("User added successfully! In a real application, this would update your user database.")
  }

  const handleDeleteUser = (id: string) => {
    // Prevent deleting yourself
    if (id === user?.id) {
      alert("You cannot delete your own account")
      return
    }

    setUsers(users.filter((u) => u.id !== id))

    // In a real app, you would delete this from your backend
    alert("User deleted successfully! In a real application, this would update your user database.")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">User Management</h2>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="mr-2 h-4 w-4" />
              Add User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New User</DialogTitle>
            </DialogHeader>

            {error && (
              <Alert variant="destructive" className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="username" className="text-right">
                  Username
                </Label>
                <Input
                  id="username"
                  placeholder="name.lastname"
                  value={newUser.username || ""}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="fullName" className="text-right">
                  Full Name
                </Label>
                <Input
                  id="fullName"
                  placeholder="John Doe"
                  value={newUser.fullName || ""}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="birthYear" className="text-right">
                  Birth Year
                </Label>
                <Input
                  id="birthYear"
                  placeholder="YYYY"
                  value={newUser.birthYear || ""}
                  onChange={(e) => setNewUser({ ...newUser, birthYear: e.target.value })}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="role" className="text-right">
                  Role
                </Label>
                <Select
                  value={newUser.role}
                  onValueChange={(value) => setNewUser({ ...newUser, role: value as "admin" | "editor" | "viewer" })}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrator</SelectItem>
                    <SelectItem value="editor">Editor</SelectItem>
                    <SelectItem value="viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleAddUser}>Add User</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <ScrollArea className="h-[500px] rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Username</TableHead>
              <TableHead>Full Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Last Login</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.username}</TableCell>
                <TableCell>{user.fullName}</TableCell>
                <TableCell>
                  <Badge variant={user.role === "admin" ? "default" : user.role === "editor" ? "secondary" : "outline"}>
                    {user.role === "admin" ? "Administrator" : user.role === "editor" ? "Editor" : "Viewer"}
                  </Badge>
                </TableCell>
                <TableCell>{user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "Never"}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteUser(user.id)}
                      disabled={user.id === "1"} // Prevent deleting the main admin
                    >
                      <UserX className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>

      <div className="bg-muted p-4 rounded-md text-sm">
        <p className="font-medium mb-2">Note for Developers:</p>
        <p className="text-muted-foreground">
          In a production environment, you would need to update the <code>AUTHORIZED_USERS</code> array in
          <code>contexts/auth-context.tsx</code> to add or remove users. This interface is a mockup to demonstrate how
          user management would work with a proper backend.
        </p>
      </div>
    </div>
  )
}
