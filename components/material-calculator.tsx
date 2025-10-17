"use client"

import { useMemo, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { SignData, MaterialRequirements } from "@/types/sign-data"
import { Badge } from "@/components/ui/badge"

interface MaterialCalculatorProps {
  signs: SignData[]
}

export default function MaterialCalculator({ signs }: MaterialCalculatorProps) {
  // Update the calculateMaterials function to handle the new destruction levels
  const calculateMaterials = useCallback((sign: SignData): MaterialRequirements => {
    const { type, maintenanceAction, dimensions } = sign
    const volume = (dimensions.length * dimensions.width * dimensions.height) / 1000000 // Convert to cubic meters

    const materials: MaterialRequirements = {}

    switch (maintenanceAction) {
      case "cleaning":
        materials.cleaningSupplies = 1
        break

      case "painting":
        // Calculate paint based on surface area (excluding bottom)
        const surfaceArea =
          (2 * dimensions.length * dimensions.width + // top and bottom
            2 * dimensions.length * dimensions.height + // front and back
            2 * dimensions.width * dimensions.height) /
          10000 // sides, convert to square meters

        materials.paint = Math.ceil(surfaceArea * 0.25) // 0.25L per square meter
        materials.cleaningSupplies = 1
        break

      case "repair":
        materials.cement = type === "primary" ? 5 : 3
        materials.sand = type === "primary" ? 10 : 6
        materials.adhesives = 1
        break

      case "partial_replacement":
        materials.cement = type === "primary" ? 15 : 8
        materials.sand = type === "primary" ? 30 : 15
        materials.ironConcrete = type === "primary" ? 5 : 3
        materials.adhesives = 2
        break

      case "full_replacement":
        // Calculate concrete mix (1:2:3 ratio of cement:sand:gravel)
        materials.cement = Math.ceil(volume * 350) // 350kg per cubic meter
        materials.sand = Math.ceil(volume * 700) // 700kg per cubic meter
        materials.ironConcrete = Math.ceil(type === "primary" ? 10 : 5)
        materials.replacementParts = 1
        break
    }

    return materials
  }, [])

  const totalMaterials = useMemo(() => {
    const totals: MaterialRequirements = {}

    signs.forEach((sign) => {
      const materials = calculateMaterials(sign)

      Object.entries(materials).forEach(([key, value]) => {
        const materialKey = key as keyof MaterialRequirements
        totals[materialKey] = (totals[materialKey] || 0) + value
      })
    })

    return totals
  }, [signs, calculateMaterials])

  const getMaterialUnit = useCallback((materialKey: string): string => {
    switch (materialKey) {
      case "cement":
      case "sand":
      case "ironConcrete":
        return "kg"
      case "adhesives":
      case "paint":
        return "liters"
      default:
        return "units"
    }
  }, [])

  const formatMaterialName = useCallback((name: string): string => {
    return name.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())
  }, [])

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold">Material Requirements</h2>
        <p className="text-sm md:text-base text-muted-foreground">
          Calculated based on {signs.length} selected sign{signs.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2 px-4 pt-4 md:px-6">
            <CardTitle className="text-base md:text-lg">Concrete Materials</CardTitle>
            <CardDescription className="text-xs md:text-sm">Cement, sand, and iron concrete</CardDescription>
          </CardHeader>
          <CardContent className="px-4 md:px-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm md:text-base">
                <span className="text-muted-foreground">Cement:</span>
                <span className="font-medium">{totalMaterials.cement || 0} kg</span>
              </div>
              <div className="flex justify-between text-sm md:text-base">
                <span className="text-muted-foreground">Sand:</span>
                <span className="font-medium">{totalMaterials.sand || 0} kg</span>
              </div>
              <div className="flex justify-between text-sm md:text-base">
                <span className="text-muted-foreground">Iron Concrete:</span>
                <span className="font-medium">{totalMaterials.ironConcrete || 0} kg</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 px-4 pt-4 md:px-6">
            <CardTitle className="text-base md:text-lg">Surface Materials</CardTitle>
            <CardDescription className="text-xs md:text-sm">Paint and adhesives</CardDescription>
          </CardHeader>
          <CardContent className="px-4 md:px-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm md:text-base">
                <span className="text-muted-foreground">Paint:</span>
                <span className="font-medium">{totalMaterials.paint || 0} liters</span>
              </div>
              <div className="flex justify-between text-sm md:text-base">
                <span className="text-muted-foreground">Adhesives:</span>
                <span className="font-medium">{totalMaterials.adhesives || 0} liters</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 px-4 pt-4 md:px-6">
            <CardTitle className="text-base md:text-lg">Other Materials</CardTitle>
            <CardDescription className="text-xs md:text-sm">Cleaning supplies and replacement parts</CardDescription>
          </CardHeader>
          <CardContent className="px-4 md:px-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm md:text-base">
                <span className="text-muted-foreground">Cleaning Supplies:</span>
                <span className="font-medium">{totalMaterials.cleaningSupplies || 0} units</span>
              </div>
              <div className="flex justify-between text-sm md:text-base">
                <span className="text-muted-foreground">Replacement Parts:</span>
                <span className="font-medium">{totalMaterials.replacementParts || 0} units</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-4 md:px-6">
          <CardTitle className="text-base md:text-lg">Detailed Material Breakdown</CardTitle>
          <CardDescription className="text-xs md:text-sm">Materials required for each sign</CardDescription>
        </CardHeader>
        <CardContent className="px-2 md:px-6">
          <div className="relative overflow-x-auto overflow-y-auto max-h-[300px] md:max-h-[400px] rounded-md border">
            <Table className="min-w-[800px]">
              <TableHeader className="sticky top-0 bg-background z-10">
                <TableRow>
                  <TableHead className="text-xs md:text-sm min-w-[100px] sticky left-0 bg-background">Sign</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[80px]">Type</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[100px]">Maintenance</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[70px]">Cement</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[70px]">Sand</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[70px]">Iron</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[70px]">Paint</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[80px]">Adhesives</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[100px]">Other</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {signs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-6 text-muted-foreground text-sm">
                      No signs selected. Select signs to calculate materials.
                    </TableCell>
                  </TableRow>
                ) : (
                  signs.map((sign) => {
                    const materials = calculateMaterials(sign)
                    return (
                      <TableRow key={sign.id}>
                        <TableCell className="font-medium text-xs md:text-sm sticky left-0 bg-background">
                          {sign.name}
                        </TableCell>
                        <TableCell>
                          <Badge variant={sign.type === "primary" ? "default" : "secondary"} className="text-xs">
                            {sign.type === "primary" ? "Primary" : "Secondary"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs md:text-sm">
                          {sign.maintenanceAction
                            .split("_")
                            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                            .join(" ")}
                        </TableCell>
                        <TableCell className="text-xs md:text-sm">{materials.cement || "-"}</TableCell>
                        <TableCell className="text-xs md:text-sm">{materials.sand || "-"}</TableCell>
                        <TableCell className="text-xs md:text-sm">{materials.ironConcrete || "-"}</TableCell>
                        <TableCell className="text-xs md:text-sm">{materials.paint || "-"}</TableCell>
                        <TableCell className="text-xs md:text-sm">{materials.adhesives || "-"}</TableCell>
                        <TableCell className="text-xs md:text-sm">
                          {materials.cleaningSupplies ? `${materials.cleaningSupplies} cleaning` : ""}
                          {materials.replacementParts ? `${materials.replacementParts} parts` : ""}
                          {!materials.cleaningSupplies && !materials.replacementParts ? "-" : ""}
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
