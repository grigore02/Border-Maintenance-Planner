"use client"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { SignData, CostEstimate } from "@/types/sign-data"
import { Badge } from "@/components/ui/badge"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface CostEstimatorProps {
  signs: SignData[]
}

export default function CostEstimator({ signs }: CostEstimatorProps) {
  const calculateCosts = useMemo(() => {
    return (sign: SignData): CostEstimate => {
      const { type, maintenanceAction } = sign

      // Base costs
      let materialsCost = 0
      let laborCost = 0
      let equipmentCost = 0
      const transportCost = 50 // Base transport cost
      let timeRequired = 0

      // Calculate based on maintenance action and sign type
      switch (maintenanceAction) {
        case "cleaning":
          materialsCost = type === "primary" ? 20 : 15
          laborCost = type === "primary" ? 50 : 40
          equipmentCost = 10
          timeRequired = type === "primary" ? 1 : 0.75
          break

        case "painting":
          materialsCost = type === "primary" ? 60 : 40
          laborCost = type === "primary" ? 100 : 80
          equipmentCost = 30
          timeRequired = type === "primary" ? 2 : 1.5
          break

        case "repair":
          materialsCost = type === "primary" ? 120 : 80
          laborCost = type === "primary" ? 200 : 150
          equipmentCost = 50
          timeRequired = type === "primary" ? 4 : 3
          break

        case "partial_replacement":
          materialsCost = type === "primary" ? 250 : 180
          laborCost = type === "primary" ? 350 : 250
          equipmentCost = 100
          timeRequired = type === "primary" ? 8 : 6
          break

        case "full_replacement":
          materialsCost = type === "primary" ? 500 : 350
          laborCost = type === "primary" ? 600 : 400
          equipmentCost = 200
          timeRequired = type === "primary" ? 16 : 12
          break
      }

      const total = materialsCost + laborCost + equipmentCost + transportCost

      return {
        materials: materialsCost,
        labor: laborCost,
        equipment: equipmentCost,
        transport: transportCost,
        total,
        timeRequired,
      }
    }
  }, [])

  const costData = useMemo(() => {
    return signs.map((sign) => {
      const costs = calculateCosts(sign)
      return {
        name: sign.name,
        type: sign.type,
        action: sign.maintenanceAction,
        ...costs,
      }
    })
  }, [signs, calculateCosts])

  const totalCosts = useMemo(() => {
    if (costData.length === 0)
      return {
        materials: 0,
        labor: 0,
        equipment: 0,
        transport: 0,
        total: 0,
        timeRequired: 0,
      }

    return costData.reduce(
      (acc, curr) => ({
        materials: acc.materials + curr.materials,
        labor: acc.labor + curr.labor,
        equipment: acc.equipment + curr.equipment,
        transport: acc.transport + curr.transport,
        total: acc.total + curr.total,
        timeRequired: acc.timeRequired + curr.timeRequired,
      }),
      {
        materials: 0,
        labor: 0,
        equipment: 0,
        transport: 0,
        total: 0,
        timeRequired: 0,
      },
    )
  }, [costData])

  const chartData = useMemo(() => {
    return [
      { name: "Materials", value: totalCosts.materials },
      { name: "Labor", value: totalCosts.labor },
      { name: "Equipment", value: totalCosts.equipment },
      { name: "Transport", value: totalCosts.transport },
    ]
  }, [totalCosts])

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold">Cost & Time Estimation</h2>
        <p className="text-sm md:text-base text-muted-foreground">
          Estimated for {signs.length} selected sign{signs.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:gap-6 md:grid-cols-2">
        <div className="space-y-4 md:space-y-6">
          <div className="grid grid-cols-2 gap-3 md:gap-4">
            <Card>
              <CardHeader className="pb-2 px-4 pt-4 md:px-6">
                <CardTitle className="text-xl md:text-2xl">${totalCosts.total.toLocaleString()}</CardTitle>
                <CardDescription className="text-xs md:text-sm">Total Estimated Cost</CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-2 px-4 pt-4 md:px-6">
                <CardTitle className="text-xl md:text-2xl">{totalCosts.timeRequired.toFixed(1)} hrs</CardTitle>
                <CardDescription className="text-xs md:text-sm">Total Time Required</CardDescription>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader className="px-4 md:px-6">
              <CardTitle className="text-base md:text-lg">Cost Breakdown</CardTitle>
              <CardDescription className="text-xs md:text-sm">Distribution of costs by category</CardDescription>
            </CardHeader>
            <CardContent className="px-4 md:px-6">
              <div className="h-[200px] md:h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => [`$${value}`, "Cost"]} />
                    <Bar dataKey="value" fill="hsl(var(--primary))" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="px-4 md:px-6">
            <CardTitle className="text-base md:text-lg">Cost Details</CardTitle>
            <CardDescription className="text-xs md:text-sm">Breakdown by cost category</CardDescription>
          </CardHeader>
          <CardContent className="px-4 md:px-6">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs md:text-sm font-medium">Materials</span>
                  <span className="text-xs md:text-sm font-medium">${totalCosts.materials}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2.5">
                  <div
                    className="bg-primary h-2.5 rounded-full"
                    style={{ width: `${(totalCosts.materials / totalCosts.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs md:text-sm font-medium">Labor</span>
                  <span className="text-xs md:text-sm font-medium">${totalCosts.labor}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2.5">
                  <div
                    className="bg-primary h-2.5 rounded-full"
                    style={{ width: `${(totalCosts.labor / totalCosts.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs md:text-sm font-medium">Equipment</span>
                  <span className="text-xs md:text-sm font-medium">${totalCosts.equipment}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2.5">
                  <div
                    className="bg-primary h-2.5 rounded-full"
                    style={{ width: `${(totalCosts.equipment / totalCosts.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs md:text-sm font-medium">Transport</span>
                  <span className="text-xs md:text-sm font-medium">${totalCosts.transport}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2.5">
                  <div
                    className="bg-primary h-2.5 rounded-full"
                    style={{ width: `${(totalCosts.transport / totalCosts.total) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t">
              <div className="flex justify-between">
                <span className="text-sm md:text-base font-medium">Total Cost:</span>
                <span className="text-sm md:text-base font-bold">${totalCosts.total}</span>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-sm md:text-base font-medium">Total Time:</span>
                <span className="text-sm md:text-base font-bold">{totalCosts.timeRequired.toFixed(1)} hours</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-4 md:px-6">
          <CardTitle className="text-base md:text-lg">Detailed Cost Breakdown</CardTitle>
          <CardDescription className="text-xs md:text-sm">Costs and time for each sign</CardDescription>
        </CardHeader>
        <CardContent className="px-2 md:px-6">
          <div className="relative h-[250px] md:h-[300px] overflow-y-auto overflow-x-auto border rounded-md">
            <Table className="min-w-[900px]">
              <TableHeader className="sticky top-0 bg-background z-10">
                <TableRow>
                  <TableHead className="text-xs md:text-sm min-w-[120px] sticky left-0 bg-background z-20">
                    Sign
                  </TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[80px]">Type</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[120px]">Maintenance</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[90px]">Materials</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[80px]">Labor</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[100px]">Equipment</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[90px]">Transport</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[80px]">Total</TableHead>
                  <TableHead className="text-xs md:text-sm min-w-[90px]">Time (hrs)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {costData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-6 text-muted-foreground text-sm">
                      No signs selected. Select signs to calculate costs.
                    </TableCell>
                  </TableRow>
                ) : (
                  costData.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium text-xs md:text-sm sticky left-0 bg-background">
                        {item.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant={item.type === "primary" ? "default" : "secondary"} className="text-xs">
                          {item.type === "primary" ? "Primary" : "Secondary"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs md:text-sm">
                        {item.action
                          .split("_")
                          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                          .join(" ")}
                      </TableCell>
                      <TableCell className="text-xs md:text-sm">${item.materials}</TableCell>
                      <TableCell className="text-xs md:text-sm">${item.labor}</TableCell>
                      <TableCell className="text-xs md:text-sm">${item.equipment}</TableCell>
                      <TableCell className="text-xs md:text-sm">${item.transport}</TableCell>
                      <TableCell className="font-bold text-xs md:text-sm">${item.total}</TableCell>
                      <TableCell className="text-xs md:text-sm">{item.timeRequired.toFixed(1)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
