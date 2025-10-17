export type SignType = "primary" | "secondary"
export type SignStatus = "buna" | "deteriorata" | "lipsa" | "inclinata" | "rasturnata" | "ingropata" | "deplasata"
export type MaintenanceAction = "cleaning" | "painting" | "repair" | "partial_replacement" | "full_replacement"

export interface Coordinates {
  latitude: number
  longitude: number
}

export interface UTMCoordinates {
  zone: number
  easting: number
  northing: number
  hemisphere: "N" | "S"
}

export interface PhotoData {
  id: string
  url: string
  type: "before" | "after" | "progress" | "damage"
  timestamp: string
  filename?: string
  fileSize?: number
  description?: string
  driveFileId?: string
  driveWebViewLink?: string
  driveWebContentLink?: string
}

export interface SignData {
  id: string
  name: string
  type: SignType
  coordinates: Coordinates
  status: SignStatus
  maintenanceAction: MaintenanceAction
  lastMaintenance?: string
  notes?: string
  photos: PhotoData[]
  dimensions: {
    length: number
    width: number
    height: number
  }
}

export interface MaterialRequirements {
  cement?: number // kg
  ironConcrete?: number // kg
  sand?: number // kg
  adhesives?: number // liters
  paint?: number // liters
  cleaningSupplies?: number // units
  replacementParts?: number // units
}

export interface CostEstimate {
  materials: number
  labor: number
  equipment: number
  transport: number
  total: number
  timeRequired: number // hours
}
