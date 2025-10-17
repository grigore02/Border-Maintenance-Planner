export interface User {
  id: string
  username: string // in format name.lastname
  fullName: string
  birthYear: string // 4-digit year used as password
  role: "admin" | "editor" | "viewer"
  lastLogin?: string
}

export interface AuditLog {
  id: string
  timestamp: string
  userId: string
  username: string
  action: "create" | "update" | "delete" | "import" | "login" | "logout"
  entityType: "sign" | "user" | "system"
  entityId?: string
  details: string
  previousValue?: any
  newValue?: any
}
