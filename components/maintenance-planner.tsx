"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import SignInput from "@/components/sign-input"
import MaterialCalculator from "@/components/material-calculator"
import CostEstimator from "@/components/cost-estimator"
import MapView from "@/components/map-view"
import ReportGenerator from "@/components/report-generator"
import AuditLogViewer from "@/components/audit-log-viewer"
import type { SignData } from "@/types/sign-data"
import { LogOut, UserIcon } from "lucide-react"
import UserManagement from "@/components/user-management"
import PhotoGallery from "@/components/photo-gallery"

export default function MaintenancePlanner() {
  const [signs, setSigns] = useState<SignData[]>([])
  const [selectedSigns, setSelectedSigns] = useState<string[]>([])
  const { user, logout, logAction } = useAuth()

  const addSign = (sign: SignData) => {
    setSigns((prev) => [...prev, sign])
    logAction("create", "sign", sign.id, `Created new sign: ${sign.name}`, null, sign)
  }

  const updateSign = (id: string, updatedSign: Partial<SignData>) => {
    setSigns((prev) => {
      const oldSign = prev.find((sign) => sign.id === id)
      const newSigns = prev.map((sign) => (sign.id === id ? { ...sign, ...updatedSign } : sign))

      logAction(
        "update",
        "sign",
        id,
        `Updated sign: ${oldSign?.name}`,
        oldSign,
        newSigns.find((sign) => sign.id === id),
      )

      return newSigns
    })
  }

  const deleteSign = (id: string) => {
    setSigns((prev) => {
      const signToDelete = prev.find((sign) => sign.id === id)

      logAction("delete", "sign", id, `Deleted sign: ${signToDelete?.name}`, signToDelete, null)

      return prev.filter((sign) => sign.id !== id)
    })

    setSelectedSigns((prev) => prev.filter((signId) => signId !== id))
  }

  const toggleSignSelection = (id: string) => {
    setSelectedSigns((prev) => (prev.includes(id) ? prev.filter((signId) => signId !== id) : [...prev, id]))
  }

  const importSigns = (importedSigns: Partial<SignData>[]) => {
    setSigns((prev) => {
      const newSigns = [...prev, ...(importedSigns as SignData[])]

      logAction("import", "sign", undefined, `Imported ${importedSigns.length} signs`, null, importedSigns)

      return newSigns
    })
  }

  return (
    <div className="container mx-auto py-3 px-4 md:py-6 space-y-4 md:space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:justify-between md:items-center">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Border Sign Maintenance Planner</h1>

        <div className="flex items-center gap-3 md:gap-4">
          <div className="flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium truncate max-w-[150px] md:max-w-none">
              {user?.fullName || user?.username}
            </span>
          </div>

          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">Logout</span>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="input" className="w-full">
        <div className="w-full overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
          <TabsList className="inline-flex md:grid md:grid-cols-8 w-auto md:w-full h-auto gap-1 min-w-full md:min-w-0">
            <TabsTrigger value="input" className="text-xs md:text-sm px-3 py-2 whitespace-nowrap flex-shrink-0">
              Sign Input
            </TabsTrigger>
            <TabsTrigger value="materials" className="text-xs md:text-sm px-3 py-2 whitespace-nowrap flex-shrink-0">
              Materials
            </TabsTrigger>
            <TabsTrigger value="costs" className="text-xs md:text-sm px-3 py-2 whitespace-nowrap flex-shrink-0">
              Cost & Time
            </TabsTrigger>
            <TabsTrigger value="map" className="text-xs md:text-sm px-3 py-2 whitespace-nowrap flex-shrink-0">
              Map View
            </TabsTrigger>
            <TabsTrigger value="photos" className="text-xs md:text-sm px-3 py-2 whitespace-nowrap flex-shrink-0">
              Photos
            </TabsTrigger>
            <TabsTrigger value="reports" className="text-xs md:text-sm px-3 py-2 whitespace-nowrap flex-shrink-0">
              Reports
            </TabsTrigger>
            <TabsTrigger value="audit" className="text-xs md:text-sm px-3 py-2 whitespace-nowrap flex-shrink-0">
              Audit Log
            </TabsTrigger>
            {user?.role === "admin" && (
              <TabsTrigger value="users" className="text-xs md:text-sm px-3 py-2 whitespace-nowrap flex-shrink-0">
                Users
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        <TabsContent value="input" className="mt-4 md:mt-6">
          <Card>
            <CardContent className="pt-4 md:pt-6 px-3 md:px-6">
              <SignInput
                signs={signs}
                onAddSign={addSign}
                onUpdateSign={updateSign}
                onDeleteSign={deleteSign}
                onToggleSelection={toggleSignSelection}
                onImportSigns={importSigns}
                selectedSigns={selectedSigns}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="materials" className="mt-4 md:mt-6">
          <Card>
            <CardContent className="pt-4 md:pt-6 px-3 md:px-6">
              <MaterialCalculator
                signs={signs.filter((sign) => (selectedSigns.length ? selectedSigns.includes(sign.id) : true))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="costs" className="mt-4 md:mt-6">
          <Card>
            <CardContent className="pt-4 md:pt-6 px-3 md:px-6">
              <CostEstimator
                signs={signs.filter((sign) => (selectedSigns.length ? selectedSigns.includes(sign.id) : true))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="map" className="mt-4 md:mt-6">
          <Card>
            <CardContent className="pt-4 md:pt-6 px-3 md:px-6">
              <MapView signs={signs} selectedSigns={selectedSigns} onToggleSelection={toggleSignSelection} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="photos" className="mt-4 md:mt-6">
          <Card>
            <CardContent className="pt-4 md:pt-6 px-3 md:px-6">
              <PhotoGallery signs={signs} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="mt-4 md:mt-6">
          <Card>
            <CardContent className="pt-4 md:pt-6 px-3 md:px-6">
              <ReportGenerator
                signs={signs.filter((sign) => (selectedSigns.length ? selectedSigns.includes(sign.id) : true))}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="mt-4 md:mt-6">
          <Card>
            <CardContent className="pt-4 md:pt-6 px-3 md:px-6">
              <AuditLogViewer />
            </CardContent>
          </Card>
        </TabsContent>

        {user?.role === "admin" && (
          <TabsContent value="users" className="mt-4 md:mt-6">
            <Card>
              <CardContent className="pt-4 md:pt-6 px-3 md:px-6">
                <UserManagement />
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
