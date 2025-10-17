"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { FileSpreadsheet, AlertCircle, CheckCircle2, Info } from "lucide-react"
import type { SignData } from "@/types/sign-data"
import * as XLSX from "xlsx"

interface FileImportProps {
  onImportSigns: (signs: Partial<SignData>[]) => void
}

export default function FileImport({ onImportSigns }: FileImportProps) {
  const [importStatus, setImportStatus] = useState<{
    status: "idle" | "success" | "error"
    message: string
    count?: number
    debugInfo?: any
  }>({ status: "idle", message: "" })

  // Extract geographic coordinates from row - simplified approach
  const extractCoordinates = (row: any): { latitude: number; longitude: number } => {
    // Try different possible column names for latitude
    const latValue = row.Latitude || row.latitude || row.Lat || row.lat || row.decimal_lat || row.Y || row.y || 0

    // Try different possible column names for longitude
    const lngValue =
      row.Longitude ||
      row.longitude ||
      row.Lng ||
      row.lng ||
      row.Long ||
      row.long ||
      row.decimal_lng ||
      row.X ||
      row.x ||
      0

    const latitude = Number.parseFloat(latValue)
    const longitude = Number.parseFloat(lngValue)

    console.log("Extracting coordinates:", {
      row,
      latValue,
      lngValue,
      latitude,
      longitude,
    })

    // Validate that coordinates are in reasonable geographic ranges
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      console.warn("Coordinates out of valid range:", { latitude, longitude })
    }

    return { latitude, longitude }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: "array" })

        // Assume the first sheet contains the data
        const firstSheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[firstSheetName]

        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet)

        // Log the first row to see the structure
        if (jsonData.length > 0) {
          console.log("First row of imported data:", jsonData[0])
          console.log("Column headers:", Object.keys(jsonData[0]))
        }

        const debugInfo: any[] = []

        // Process the data
        const importedSigns: Partial<SignData>[] = jsonData.map((row: any, index) => {
          // Get the name from the first column (regardless of its header name)
          const name = row[Object.keys(row)[0]] || `Sign-${index + 1}`

          // Determine sign type - if name contains "/", set type to "secondary"
          const type = name.includes("/") ? "secondary" : row.Type || row.type || "primary"

          // Extract coordinates directly as geographic coordinates
          const coordinates = extractCoordinates(row)

          // Store debug info for the first few rows
          if (index < 5) {
            debugInfo.push({
              name,
              originalRow: row,
              extractedCoordinates: coordinates,
            })
          }

          console.log(`Sign ${name}:`, {
            extractedCoordinates: coordinates,
          })

          return {
            id: `imported-${Date.now()}-${index}`,
            name: name,
            type: type,
            coordinates: coordinates,
            status: "buna", // Default value
            maintenanceAction: "cleaning", // Default value
            photos: [],
            dimensions: {
              length: type === "secondary" ? 30 : 40,
              width: type === "secondary" ? 30 : 40,
              height: type === "secondary" ? 70 : 120,
            },
          }
        })

        if (importedSigns.length > 0) {
          onImportSigns(importedSigns)
          setImportStatus({
            status: "success",
            message: "File imported successfully with geographic coordinates",
            count: importedSigns.length,
            debugInfo: debugInfo,
          })
        } else {
          setImportStatus({
            status: "error",
            message: "No valid data found in the file",
          })
        }
      } catch (error) {
        console.error("Error importing file:", error)
        setImportStatus({
          status: "error",
          message: "Error processing file. Please check the format.",
        })
      }
    }

    reader.readAsArrayBuffer(file)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Import Signs</CardTitle>
        <CardDescription>
          Import border signs from an Excel file with geographic coordinates (Latitude/Longitude)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Input type="file" accept=".xlsx,.xls" onChange={handleFileUpload} className="flex-1" />
            <Button variant="outline">
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Browse
            </Button>
          </div>

          {importStatus.status === "success" && (
            <Alert variant="default" className="bg-green-50 text-green-800 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertTitle>Import Successful</AlertTitle>
              <AlertDescription>
                <div className="space-y-2">
                  <p>Successfully imported {importStatus.count} signs with geographic coordinates.</p>
                  {importStatus.debugInfo && importStatus.debugInfo.length > 0 && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-sm font-medium">Debug Info (First 5 signs)</summary>
                      <div className="mt-2 text-xs bg-white p-2 rounded border">
                        {importStatus.debugInfo.map((info: any, index: number) => (
                          <div key={index} className="mb-2 p-2 border-l-2 border-green-200">
                            <p>
                              <strong>{info.name}</strong>
                            </p>
                            <p>
                              Coordinates: {info.extractedCoordinates.latitude.toFixed(6)},{" "}
                              {info.extractedCoordinates.longitude.toFixed(6)}
                            </p>
                            <p className="text-gray-600">
                              Original: {JSON.stringify(info.originalRow).substring(0, 100)}...
                            </p>
                          </div>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {importStatus.status === "error" && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Import Failed</AlertTitle>
              <AlertDescription>{importStatus.message}</AlertDescription>
            </Alert>
          )}

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Geographic Coordinates Expected</AlertTitle>
            <AlertDescription>
              <div className="text-sm space-y-2">
                <p>
                  This import expects <strong>geographic coordinates</strong> (decimal degrees):
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>
                    <strong>Latitude:</strong> -90 to +90 (Romania/Hungary border: ~46-48°N)
                  </li>
                  <li>
                    <strong>Longitude:</strong> -180 to +180 (Romania/Hungary border: ~20-23°E)
                  </li>
                  <li>
                    <strong>Format:</strong> Decimal degrees (e.g., 46.123456, 22.654321)
                  </li>
                </ul>
                <p className="text-blue-700 font-medium">
                  No coordinate conversion will be applied - coordinates are used directly.
                </p>
              </div>
            </AlertDescription>
          </Alert>

          <div className="text-sm text-muted-foreground">
            <p className="font-medium mb-2">Expected file format:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Excel file (.xlsx or .xls)</li>
              <li>First column should contain the sign names</li>
              <li>Signs with names containing "/" will automatically be set as secondary type</li>
            </ul>

            <p className="font-medium mt-3 mb-2">Supported coordinate column names:</p>
            <div className="border rounded-md p-3">
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>
                  <strong>Latitude:</strong> Latitude, latitude, Lat, lat, decimal_lat, Y, y
                </li>
                <li>
                  <strong>Longitude:</strong> Longitude, longitude, Lng, lng, Long, long, decimal_lng, X, x
                </li>
              </ul>
            </div>

            <div className="mt-3 p-2 bg-green-50 rounded-md">
              <p className="text-xs text-green-800">
                <strong>Romania-Hungary Border Reference:</strong> Coordinates should be approximately 46-48°N latitude
                and 20-23°E longitude.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
