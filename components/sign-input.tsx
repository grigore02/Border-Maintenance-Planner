"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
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
import { Textarea } from "@/components/ui/textarea"
import { PlusCircle, Trash2, Edit, MapPin, FileSpreadsheet } from "lucide-react"
import type { SignData, SignType, SignStatus, MaintenanceAction } from "@/types/sign-data"
import { Badge } from "@/components/ui/badge"
import FileImport from "@/components/file-import"
import PhotoManager from "@/components/photo-manager"

interface SignInputProps {
  signs: SignData[]
  selectedSigns: string[]
  onAddSign: (sign: SignData) => void
  onUpdateSign: (id: string, sign: Partial<SignData>) => void
  onDeleteSign: (id: string) => void
  onToggleSelection: (id: string) => void
  onImportSigns: (signs: Partial<SignData>[]) => void
}

export default function SignInput({
  signs,
  selectedSigns,
  onAddSign,
  onUpdateSign,
  onDeleteSign,
  onToggleSelection,
  onImportSigns,
}: SignInputProps) {
  const [newSign, setNewSign] = useState<Partial<SignData>>({
    type: "primary",
    status: "buna",
    maintenanceAction: "cleaning",
    photos: [],
    coordinates: { latitude: 0, longitude: 0 },
    dimensions: {
      length: 40,
      width: 40,
      height: 120,
    },
  })

  const [editingSign, setEditingSign] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  const handleTypeChange = (type: SignType) => {
    const dimensions =
      type === "primary" ? { length: 40, width: 40, height: 120 } : { length: 30, width: 30, height: 70 }

    if (editingSign) {
      onUpdateSign(editingSign, { type, dimensions })
    } else {
      setNewSign({ ...newSign, type, dimensions })
    }
  }

  const handleStatusChange = (status: SignStatus) => {
    // Automatically suggest maintenance action based on status
    let suggestedAction: MaintenanceAction = "cleaning"

    switch (status) {
      case "buna":
        suggestedAction = "cleaning"
        break
      case "deteriorata":
        suggestedAction = "repair"
        break
      case "lipsa":
        suggestedAction = "full_replacement"
        break
      case "inclinata":
      case "rasturnata":
      case "ingropata":
        suggestedAction = "partial_replacement"
        break
      case "deplasata":
        suggestedAction = "repair"
        break
    }

    if (editingSign) {
      onUpdateSign(editingSign, {
        status: status,
        maintenanceAction: suggestedAction,
      })
    } else {
      setNewSign({
        ...newSign,
        status: status,
        maintenanceAction: suggestedAction,
      })
    }
  }

  const handleAddSign = () => {
    if (!newSign.name || !newSign.coordinates) return

    const sign: SignData = {
      id: Date.now().toString(),
      name: newSign.name,
      type: newSign.type as SignType,
      coordinates: newSign.coordinates,
      status: newSign.status as SignStatus,
      maintenanceAction: newSign.maintenanceAction as MaintenanceAction,
      notes: newSign.notes,
      photos: [],
      dimensions: newSign.dimensions!,
    }

    onAddSign(sign)

    // Reset form
    setNewSign({
      type: "primary",
      status: "buna",
      maintenanceAction: "cleaning",
      photos: [],
      coordinates: { latitude: 0, longitude: 0 },
      dimensions: { length: 40, width: 40, height: 120 },
    })
  }

  const handleEditSign = () => {
    if (!editingSign) return
    setEditingSign(null)
  }

  const startEditing = (sign: SignData) => {
    setEditingSign(sign.id)
    setNewSign({ ...sign })
  }

  const filteredSigns = signs.filter((sign) => sign.name.toLowerCase().includes(searchTerm.toLowerCase()))

  const handleImportSigns = (importedSigns: Partial<SignData>[]) => {
    onImportSigns(importedSigns)
  }

  const getStatusColor = (status: SignStatus) => {
    switch (status) {
      case "buna":
        return "border-green-500 text-green-500"
      case "deteriorata":
        return "border-yellow-500 text-yellow-500"
      case "lipsa":
        return "border-red-500 text-red-500"
      case "inclinata":
        return "border-orange-500 text-orange-500"
      case "rasturnata":
        return "border-purple-500 text-purple-500"
      case "ingropata":
        return "border-blue-500 text-blue-500"
      case "deplasata":
        return "border-indigo-500 text-indigo-500"
      default:
        return "border-gray-500 text-gray-500"
    }
  }

  const getStatusText = (status: SignStatus) => {
    switch (status) {
      case "buna":
        return "Bună"
      case "deteriorata":
        return "Deteriorată"
      case "lipsa":
        return "Lipsă"
      case "inclinata":
        return "Înclinată"
      case "rasturnata":
        return "Răsturnată"
      case "ingropata":
        return "Îngropată"
      case "deplasata":
        return "Deplasată"
      default:
        return status
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h2 className="text-2xl font-bold">Border Signs</h2>
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <Input
            placeholder="Search signs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-64"
          />
          <div className="flex gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex-1 md:flex-none bg-transparent">
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Import XLS
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Import Signs from Excel</DialogTitle>
                </DialogHeader>
                <FileImport onImportSigns={handleImportSigns} />
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="flex-1 md:flex-none">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Sign
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[550px]">
                <DialogHeader>
                  <DialogTitle>{editingSign ? "Edit Border Sign" : "Add New Border Sign"}</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Sign Name
                    </Label>
                    <Input
                      id="name"
                      placeholder="e.g., A1 or B2.1"
                      value={newSign.name || ""}
                      onChange={(e) =>
                        editingSign
                          ? onUpdateSign(editingSign, { name: e.target.value })
                          : setNewSign({ ...newSign, name: e.target.value })
                      }
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">
                      Sign Type
                    </Label>
                    <Select value={newSign.type} onValueChange={(value: SignType) => handleTypeChange(value)}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="primary">Primary (40×40×120cm)</SelectItem>
                        <SelectItem value="secondary">Secondary (30×30×70cm)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="coordinates" className="text-right">
                      Coordinates
                    </Label>
                    <div className="col-span-3 flex gap-2">
                      <Input
                        placeholder="Latitude"
                        type="number"
                        step="0.000001"
                        value={newSign.coordinates?.latitude || 0}
                        onChange={(e) => {
                          const value = Number.parseFloat(e.target.value)
                          if (editingSign) {
                            onUpdateSign(editingSign, {
                              coordinates: {
                                ...newSign.coordinates!,
                                latitude: value,
                              },
                            })
                          } else {
                            setNewSign({
                              ...newSign,
                              coordinates: {
                                ...newSign.coordinates!,
                                latitude: value,
                              },
                            })
                          }
                        }}
                      />
                      <Input
                        placeholder="Longitude"
                        type="number"
                        step="0.000001"
                        value={newSign.coordinates?.longitude || 0}
                        onChange={(e) => {
                          const value = Number.parseFloat(e.target.value)
                          if (editingSign) {
                            onUpdateSign(editingSign, {
                              coordinates: {
                                ...newSign.coordinates!,
                                longitude: value,
                              },
                            })
                          } else {
                            setNewSign({
                              ...newSign,
                              coordinates: {
                                ...newSign.coordinates!,
                                longitude: value,
                              },
                            })
                          }
                        }}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="status" className="text-right">
                      Status
                    </Label>
                    <Select value={newSign.status} onValueChange={(value: SignStatus) => handleStatusChange(value)}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="buna">Bună</SelectItem>
                        <SelectItem value="deteriorata">Deteriorată</SelectItem>
                        <SelectItem value="lipsa">Lipsă</SelectItem>
                        <SelectItem value="inclinata">Înclinată</SelectItem>
                        <SelectItem value="rasturnata">Răsturnată</SelectItem>
                        <SelectItem value="ingropata">Îngropată</SelectItem>
                        <SelectItem value="deplasata">Deplasată</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="action" className="text-right">
                      Maintenance Action
                    </Label>
                    <Select
                      value={newSign.maintenanceAction}
                      onValueChange={(value: MaintenanceAction) =>
                        editingSign
                          ? onUpdateSign(editingSign, { maintenanceAction: value })
                          : setNewSign({ ...newSign, maintenanceAction: value })
                      }
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select action" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cleaning">Cleaning</SelectItem>
                        <SelectItem value="painting">Painting</SelectItem>
                        <SelectItem value="repair">Repair</SelectItem>
                        <SelectItem value="partial_replacement">Partial Replacement</SelectItem>
                        <SelectItem value="full_replacement">Full Replacement</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="notes" className="text-right">
                      Notes
                    </Label>
                    <Textarea
                      id="notes"
                      placeholder="Additional information..."
                      value={newSign.notes || ""}
                      onChange={(e) =>
                        editingSign
                          ? onUpdateSign(editingSign, { notes: e.target.value })
                          : setNewSign({ ...newSign, notes: e.target.value })
                      }
                      className="col-span-3"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button onClick={editingSign ? handleEditSign : handleAddSign}>
                      {editingSign ? "Save Changes" : "Add Sign"}
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="rounded-md border">
        <div className="overflow-x-auto overflow-y-hidden">
          <div className="max-h-[500px] overflow-y-auto">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px] sticky left-0 bg-background z-10"></TableHead>
                  <TableHead className="sticky left-[50px] bg-background z-10">Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Maintenance Action</TableHead>
                  <TableHead>Coordinates</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSigns.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                      No border signs found. Add a new sign to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSigns.map((sign) => (
                    <TableRow key={sign.id} className={selectedSigns.includes(sign.id) ? "bg-muted/50" : ""}>
                      <TableCell className="sticky left-0 bg-background">
                        <Checkbox
                          checked={selectedSigns.includes(sign.id)}
                          onCheckedChange={() => onToggleSelection(sign.id)}
                        />
                      </TableCell>
                      <TableCell className="font-medium sticky left-[50px] bg-background">{sign.name}</TableCell>
                      <TableCell>
                        <Badge variant={sign.type === "primary" ? "default" : "secondary"}>
                          {sign.type === "primary" ? "Primary" : "Secondary"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusColor(sign.status)}>
                          {getStatusText(sign.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {sign.maintenanceAction
                          .split("_")
                          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                          .join(" ")}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1 text-muted-foreground" />
                          <span className="text-xs">
                            {sign.coordinates.latitude.toFixed(6)}, {sign.coordinates.longitude.toFixed(6)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <PhotoManager sign={sign} onUpdateSign={onUpdateSign} />
                          <Button variant="ghost" size="icon" onClick={() => startEditing(sign)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => onDeleteSign(sign.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  )
}
