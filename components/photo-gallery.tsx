"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Camera, Search, Filter, Download, Calendar, MapPin } from "lucide-react"
import type { SignData, PhotoData } from "@/types/sign-data"

interface PhotoGalleryProps {
  signs: SignData[]
}

export default function PhotoGallery({ signs }: PhotoGalleryProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [photoTypeFilter, setPhotoTypeFilter] = useState<string>("all")
  const [viewingPhoto, setViewingPhoto] = useState<{ photo: PhotoData; sign: SignData } | null>(null)

  // Get all photos from all signs
  const allPhotos = signs.flatMap((sign) =>
    sign.photos.map((photo) => ({
      photo,
      sign,
    })),
  )

  // Apply filters
  const filteredPhotos = allPhotos.filter(({ photo, sign }) => {
    const matchesSearch =
      sign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (photo.description && photo.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (photo.filename && photo.filename.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesType = photoTypeFilter === "all" || photo.type === photoTypeFilter

    return matchesSearch && matchesType
  })

  // Sort by timestamp (newest first)
  const sortedPhotos = filteredPhotos.sort(
    (a, b) => new Date(b.photo.timestamp).getTime() - new Date(a.photo.timestamp).getTime(),
  )

  const getPhotoTypeColor = (type: string) => {
    switch (type) {
      case "before":
        return "bg-blue-100 text-blue-800"
      case "after":
        return "bg-green-100 text-green-800"
      case "progress":
        return "bg-yellow-100 text-yellow-800"
      case "damage":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString()
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const handleDownloadPhoto = (photo: PhotoData, signName: string) => {
    const link = document.createElement("a")
    link.href = photo.url
    link.download = photo.filename || `${signName}_${photo.type}_${photo.id}.jpg`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Photo Gallery</h2>
          <p className="text-muted-foreground">
            {sortedPhotos.length} photo{sortedPhotos.length !== 1 ? "s" : ""} from {signs.length} sign
            {signs.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search photos by sign name, filename, or description..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Select value={photoTypeFilter} onValueChange={setPhotoTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Photo Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="before">Before Maintenance</SelectItem>
            <SelectItem value="after">After Maintenance</SelectItem>
            <SelectItem value="progress">Work in Progress</SelectItem>
            <SelectItem value="damage">Damage Documentation</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {sortedPhotos.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Camera className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Photos Found</h3>
            <p className="text-muted-foreground text-center">
              {searchTerm || photoTypeFilter !== "all"
                ? "No photos match your current filters. Try adjusting your search criteria."
                : "No photos have been uploaded yet. Start by adding photos to your signs."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {sortedPhotos.map(({ photo, sign }) => (
            <Card key={`${sign.id}-${photo.id}`} className="overflow-hidden">
              <div className="aspect-square relative group cursor-pointer">
                <img
                  src={photo.url || "/placeholder.svg"}
                  alt={photo.description || `${photo.type} photo of ${sign.name}`}
                  className="w-full h-full object-cover"
                  onClick={() => setViewingPhoto({ photo, sign })}
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    onClick={() => setViewingPhoto({ photo, sign })}
                  >
                    View Full Size
                  </Button>
                </div>
              </div>
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge className={getPhotoTypeColor(photo.type)}>
                      {photo.type.charAt(0).toUpperCase() + photo.type.slice(1)}
                    </Badge>
                    {photo.fileSize && (
                      <span className="text-xs text-muted-foreground">{formatFileSize(photo.fileSize)}</span>
                    )}
                  </div>

                  <div className="flex items-center text-sm font-medium">
                    <MapPin className="h-3 w-3 mr-1" />
                    {sign.name}
                  </div>

                  <div className="flex items-center text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3 mr-1" />
                    {formatDate(photo.timestamp)}
                  </div>

                  {photo.filename && (
                    <p className="text-xs text-muted-foreground truncate" title={photo.filename}>
                      {photo.filename}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Photo Viewer Dialog */}
      {viewingPhoto && (
        <Dialog open={!!viewingPhoto} onOpenChange={() => setViewingPhoto(null)}>
          <DialogContent className="sm:max-w-[90vw] sm:max-h-[90vh]">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>
                  {viewingPhoto.sign.name} -{" "}
                  {viewingPhoto.photo.type.charAt(0).toUpperCase() + viewingPhoto.photo.type.slice(1)} Photo
                </span>
                <div className="flex items-center gap-2">
                  <Badge className={getPhotoTypeColor(viewingPhoto.photo.type)}>
                    {viewingPhoto.photo.type.charAt(0).toUpperCase() + viewingPhoto.photo.type.slice(1)}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDownloadPhoto(viewingPhoto.photo, viewingPhoto.sign.name)}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div className="flex justify-center">
                <img
                  src={viewingPhoto.photo.url || "/placeholder.svg"}
                  alt={viewingPhoto.photo.description || `${viewingPhoto.photo.type} photo`}
                  className="max-w-full max-h-[60vh] object-contain rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Sign:</span>
                  <p className="text-muted-foreground">{viewingPhoto.sign.name}</p>
                </div>
                <div>
                  <span className="font-medium">Uploaded:</span>
                  <p className="text-muted-foreground">{new Date(viewingPhoto.photo.timestamp).toLocaleString()}</p>
                </div>
                {viewingPhoto.photo.filename && (
                  <div>
                    <span className="font-medium">Filename:</span>
                    <p className="text-muted-foreground">{viewingPhoto.photo.filename}</p>
                  </div>
                )}
                {viewingPhoto.photo.fileSize && (
                  <div>
                    <span className="font-medium">File Size:</span>
                    <p className="text-muted-foreground">{formatFileSize(viewingPhoto.photo.fileSize)}</p>
                  </div>
                )}
                <div>
                  <span className="font-medium">Coordinates:</span>
                  <p className="text-muted-foreground">
                    {viewingPhoto.sign.coordinates.latitude.toFixed(6)},{" "}
                    {viewingPhoto.sign.coordinates.longitude.toFixed(6)}
                  </p>
                </div>
                <div>
                  <span className="font-medium">Sign Status:</span>
                  <p className="text-muted-foreground">{viewingPhoto.sign.status}</p>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
