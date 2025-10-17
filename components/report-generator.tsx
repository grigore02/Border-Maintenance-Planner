"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import type { SignData } from "@/types/sign-data"
import { FileText, Download, Printer, Mail, Share2 } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface ReportGeneratorProps {
  signs: SignData[]
}

export default function ReportGenerator({ signs }: ReportGeneratorProps) {
  const [reportType, setReportType] = useState<string>("summary")
  const [includeOptions, setIncludeOptions] = useState({
    materials: true,
    costs: true,
    photos: true,
    map: true,
  })

  const toggleOption = (option: keyof typeof includeOptions) => {
    setIncludeOptions((prev) => ({
      ...prev,
      [option]: !prev[option],
    }))
  }

  const generateReport = () => {
    // In a real application, this would generate a PDF or other report format
    console.log("Generating report:", {
      type: reportType,
      options: includeOptions,
      signs: signs.length,
    })

    // Mock download
    alert(
      `Report generated for ${signs.length} signs with options: ${Object.entries(includeOptions)
        .filter(([_, value]) => value)
        .map(([key]) => key)
        .join(", ")}`,
    )
  }

  const printReport = () => {
    // In a real application, this would open the print dialog
    window.print()
  }

  const emailReport = () => {
    // In a real application, this would open an email dialog or send via API
    alert("Email functionality would be implemented here")
  }

  const shareReport = () => {
    // In a real application, this would open sharing options
    alert("Share functionality would be implemented here")
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Report Generator</h2>
        <p className="text-muted-foreground">
          Generate detailed reports for {signs.length} selected sign{signs.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Report Preview</CardTitle>
              <CardDescription>Preview of the generated report</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="preview">
                <div className="w-full overflow-x-auto">
                  <TabsList className="w-full rounded-none border-b inline-flex md:grid md:grid-cols-3">
                    <TabsTrigger value="preview" className="flex-1">
                      Preview
                    </TabsTrigger>
                    <TabsTrigger value="data" className="flex-1">
                      Data
                    </TabsTrigger>
                    <TabsTrigger value="map" className="flex-1">
                      Map
                    </TabsTrigger>
                  </TabsList>
                </div>
                <TabsContent value="preview" className="p-4">
                  <div className="border rounded-md p-6 bg-white">
                    <div className="text-center mb-6">
                      <h3 className="text-xl font-bold">Border Sign Maintenance Report</h3>
                      <p className="text-muted-foreground">Generated on {new Date().toLocaleDateString()}</p>
                    </div>

                    <div className="mb-6">
                      <h4 className="font-medium mb-2">Summary</h4>
                      <p>This report contains maintenance information for {signs.length} border signs.</p>
                      <ul className="list-disc list-inside mt-2 text-sm">
                        <li>Primary signs: {signs.filter((s) => s.type === "primary").length}</li>
                        <li>Secondary signs: {signs.filter((s) => s.type === "secondary").length}</li>
                        <li>
                          Signs requiring replacement:{" "}
                          {
                            signs.filter(
                              (s) =>
                                s.maintenanceAction === "full_replacement" ||
                                s.maintenanceAction === "partial_replacement",
                            ).length
                          }
                        </li>
                        <li>Signs requiring repair: {signs.filter((s) => s.maintenanceAction === "repair").length}</li>
                        <li>
                          Signs requiring painting: {signs.filter((s) => s.maintenanceAction === "painting").length}
                        </li>
                        <li>
                          Signs requiring cleaning: {signs.filter((s) => s.maintenanceAction === "cleaning").length}
                        </li>
                      </ul>
                    </div>

                    {includeOptions.materials && (
                      <div className="mb-6">
                        <h4 className="font-medium mb-2">Material Requirements</h4>
                        <div className="text-sm">
                          <p>Total materials needed for maintenance:</p>
                          <ul className="list-disc list-inside mt-2">
                            <li>Cement: Approx. {signs.length * 50} kg</li>
                            <li>Sand: Approx. {signs.length * 100} kg</li>
                            <li>Iron Concrete: Approx. {signs.length * 15} kg</li>
                            <li>Paint: Approx. {signs.length * 2} liters</li>
                            <li>Adhesives: Approx. {signs.length * 1} liters</li>
                          </ul>
                        </div>
                      </div>
                    )}

                    {includeOptions.costs && (
                      <div className="mb-6">
                        <h4 className="font-medium mb-2">Cost Estimation</h4>
                        <div className="text-sm">
                          <p>
                            Estimated total cost: <span className="font-bold">${signs.length * 300}</span>
                          </p>
                          <p>
                            Estimated time required: <span className="font-bold">{signs.length * 4} hours</span>
                          </p>
                        </div>
                      </div>
                    )}

                    {includeOptions.map && (
                      <div className="mb-6">
                        <h4 className="font-medium mb-2">Location Map</h4>
                        <div className="border rounded bg-muted/20 h-40 flex items-center justify-center">
                          <p className="text-muted-foreground text-sm">Map preview would appear here</p>
                        </div>
                      </div>
                    )}

                    <div>
                      <h4 className="font-medium mb-2">Sign Details</h4>
                      <div className="overflow-x-auto -mx-6 px-6">
                        <table className="w-full min-w-[600px] text-sm border-collapse">
                          <thead>
                            <tr className="border-b">
                              <th className="sticky left-0 bg-white text-left py-2 pr-4 min-w-[120px]">Name</th>
                              <th className="text-left py-2 px-2 min-w-[100px]">Type</th>
                              <th className="text-left py-2 px-2 min-w-[120px]">Destruction</th>
                              <th className="text-left py-2 px-2 min-w-[140px]">Action</th>
                              {includeOptions.costs && <th className="text-right py-2 pl-2 min-w-[80px]">Cost</th>}
                            </tr>
                          </thead>
                          <tbody>
                            {signs.slice(0, 5).map((sign, index) => (
                              <tr key={index} className="border-b">
                                <td className="sticky left-0 bg-white py-2 pr-4">{sign.name}</td>
                                <td className="py-2 px-2">{sign.type === "primary" ? "Primary" : "Secondary"}</td>
                                <td className="py-2 px-2">{sign.destructionLevel}</td>
                                <td className="py-2 px-2">
                                  {sign.maintenanceAction
                                    .split("_")
                                    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                                    .join(" ")}
                                </td>
                                {includeOptions.costs && (
                                  <td className="py-2 pl-2 text-right">${sign.type === "primary" ? "350" : "250"}</td>
                                )}
                              </tr>
                            ))}
                            {signs.length > 5 && (
                              <tr>
                                <td
                                  colSpan={includeOptions.costs ? 5 : 4}
                                  className="py-2 text-center text-muted-foreground"
                                >
                                  ... and {signs.length - 5} more signs
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="data" className="p-4">
                  <div className="space-y-4">
                    <div className="border rounded-md p-4">
                      <h4 className="font-medium mb-2">Sign Data</h4>
                      <p className="text-sm text-muted-foreground">
                        The report will include detailed data for {signs.length} signs, including:
                      </p>
                      <ul className="list-disc list-inside mt-2 text-sm">
                        <li>Sign identification and location</li>
                        <li>Current condition assessment</li>
                        <li>Required maintenance actions</li>
                        <li>Material requirements per sign</li>
                        <li>Cost breakdown per sign</li>
                      </ul>
                    </div>

                    {includeOptions.materials && (
                      <div className="border rounded-md p-4">
                        <h4 className="font-medium mb-2">Material Data</h4>
                        <p className="text-sm text-muted-foreground">
                          The report will include aggregated material requirements:
                        </p>
                        <ul className="list-disc list-inside mt-2 text-sm">
                          <li>Total quantities by material type</li>
                          <li>Material breakdown by sign type</li>
                          <li>Material breakdown by maintenance action</li>
                        </ul>
                      </div>
                    )}

                    {includeOptions.costs && (
                      <div className="border rounded-md p-4">
                        <h4 className="font-medium mb-2">Cost Data</h4>
                        <p className="text-sm text-muted-foreground">The report will include detailed cost analysis:</p>
                        <ul className="list-disc list-inside mt-2 text-sm">
                          <li>Total cost estimation</li>
                          <li>Cost breakdown by category (materials, labor, equipment, transport)</li>
                          <li>Time estimation for completion</li>
                          <li>Cost per sign type and maintenance action</li>
                        </ul>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="map" className="p-4">
                  {includeOptions.map ? (
                    <div className="space-y-4">
                      <div className="border rounded-md h-[300px] bg-muted/20 flex items-center justify-center">
                        <div className="text-center">
                          <p className="text-muted-foreground mb-2">Map visualization would appear here</p>
                          <p className="text-xs text-muted-foreground">
                            Showing locations of {signs.length} border signs
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        The report will include a detailed map showing the location of all border signs, color-coded by
                        destruction level and with symbols indicating the required maintenance action.
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-[300px]">
                      <div className="text-center">
                        <p className="text-muted-foreground mb-2">Map visualization is disabled</p>
                        <p className="text-xs text-muted-foreground">
                          Enable the map option to include it in the report
                        </p>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Report Options</CardTitle>
              <CardDescription>Customize your report</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="report-type">Report Type</Label>
                  <Select value={reportType} onValueChange={setReportType}>
                    <SelectTrigger id="report-type">
                      <SelectValue placeholder="Select report type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="summary">Summary Report</SelectItem>
                      <SelectItem value="detailed">Detailed Report</SelectItem>
                      <SelectItem value="materials">Materials Report</SelectItem>
                      <SelectItem value="costs">Cost Estimation Report</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Include in Report</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="materials"
                        checked={includeOptions.materials}
                        onCheckedChange={() => toggleOption("materials")}
                      />
                      <label
                        htmlFor="materials"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Material Requirements
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="costs"
                        checked={includeOptions.costs}
                        onCheckedChange={() => toggleOption("costs")}
                      />
                      <label
                        htmlFor="costs"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Cost Estimation
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="photos"
                        checked={includeOptions.photos}
                        onCheckedChange={() => toggleOption("photos")}
                      />
                      <label
                        htmlFor="photos"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Before/After Photos
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="map" checked={includeOptions.map} onCheckedChange={() => toggleOption("map")} />
                      <label
                        htmlFor="map"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Map Visualization
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Export Options</CardTitle>
              <CardDescription>Generate and share your report</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Button className="w-full" onClick={generateReport}>
                  <FileText className="mr-2 h-4 w-4" />
                  Generate Report
                </Button>

                <div className="flex flex-col gap-2 md:grid md:grid-cols-2">
                  <Button variant="outline" onClick={printReport} className="w-full bg-transparent">
                    <Printer className="mr-2 h-4 w-4" />
                    Print
                  </Button>
                  <Button variant="outline" onClick={() => {}} className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                  <Button variant="outline" onClick={emailReport} className="w-full bg-transparent">
                    <Mail className="mr-2 h-4 w-4" />
                    Email
                  </Button>
                  <Button variant="outline" onClick={shareReport} className="w-full bg-transparent">
                    <Share2 className="mr-2 h-4 w-4" />
                    Share
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
