"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useAuth } from "@/contexts/auth-context"
import { Camera, Upload, Trash2, Eye, Download, Calendar, ExternalLink } from "lucide-react"
import type { PhotoData, SignData } from "@/types/sign-data"

interface PhotoManagerProps {
  sign: SignData
  onUpdateSign: (id: string, updates: Partial<SignData>) => void
}

export default function PhotoManager({ sign, onUpdateSign }: PhotoManagerProps) {
  const [selectedPhotoType, setSelectedPhotoType] = useState<"before" | "after" | "progress" | "damage">("before")
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [viewingPhoto, setViewingPhoto] = useState<PhotoData | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { logAction } = useAuth()

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file")
      return
    }

    // Validate file size (max 10MB for Google Drive)
    if (file.size > 10 * 1024 * 1024) {
      alert("File size must be less than 10MB")
      return
    }

    setUploadingPhoto(true)

    try {
      // Create FormData to send file to API
      const formData = new FormData()
      formData.append("file", file)
      formData.append("fileName", file.name)
      formData.append("signName", sign.name)
      formData.append("photoType", selectedPhotoType)

      // Upload to Google Drive via API route
      const response = await fetch("/api/upload-to-drive", {
        method: "POST",
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to upload photo")
      }

      // Create photo data with Google Drive links
      const photoData: PhotoData = {
        id: result.fileId,
        url: result.thumbnailLink || result.webContentLink,
        type: selectedPhotoType,
        timestamp: new Date().toISOString(),
        filename: file.name,
        fileSize: file.size,
        description: `${selectedPhotoType} photo for ${sign.name}`,
        driveFileId: result.fileId,
        driveWebViewLink: result.webViewLink,
        driveWebContentLink: result.webContentLink,
      }

      const updatedPhotos = [...sign.photos, photoData]
      onUpdateSign(sign.id, { photos: updatedPhotos })

      // Log the photo upload
      logAction(
        "create",
        "sign",
        sign.id,
        `Uploaded ${selectedPhotoType} photo for sign ${sign.name}: ${file.name} to Google Drive`,
        null,
        photoData,
      )

      alert("Photo uploaded successfully to Google Drive!")
    } catch (error) {
      console.error("[v0] Error uploading photo:", error)
      alert(
        error instanceof Error ? error.message : "Failed to upload photo. Please check your Google Drive credentials.",
      )
    } finally {
      setUploadingPhoto(false)

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleDeletePhoto = (photoId: string) => {
    const photoToDelete = sign.photos.find((p) => p.id === photoId)
    const updatedPhotos = sign.photos.filter((p) => p.id !== photoId)
    onUpdateSign(sign.id, { photos: updatedPhotos })

    // Log the photo deletion
    logAction(
      "delete",
      "sign",
      sign.id,
      `Deleted photo for sign ${sign.name}: ${photoToDelete?.filename || photoId}`,
      photoToDelete,
      null,
    )
  }

  const handleDownloadPhoto = (photo: PhotoData) => {
    const downloadUrl = photo.driveWebContentLink || photo.url
    const link = document.createElement("a")
    link.href = downloadUrl
    link.download = photo.filename || `${sign.name}_${photo.type}_${photo.id}.jpg`
    link.target = "_blank"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleOpenInDrive = (photo: PhotoData) => {
    if (photo.driveWebViewLink) {
      window.open(photo.driveWebViewLink, "_blank")
    }
  }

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

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString()
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Camera className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[800px] max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Photo Documentation - {sign.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Upload Section */}
          <div className="border rounded-lg p-4 space-y-4">
            <h3 className="font-medium">Upload New Photo to Google Drive</h3>
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1 w-full">
                <Label htmlFor="photo-type">Photo Type</Label>
                <Select
                  value={selectedPhotoType}
                  onValueChange={(value: "before" | "after" | "progress" | "damage") => setSelectedPhotoType(value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="before">Before Maintenance</SelectItem>
                    <SelectItem value="after">After Maintenance</SelectItem>
                    <SelectItem value="progress">Work in Progress</SelectItem>
                    <SelectItem value="damage">Damage Documentation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 w-full">
                <Label htmlFor="photo-upload">Select Photo</Label>
                <Input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                  ref={fileInputRef}
                />
              </div>
              <Button disabled={uploadingPhoto} className="w-full md:w-auto">
                <Upload className="mr-2 h-4 w-4" />
                {uploadingPhoto ? "Uploading..." : "Upload"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Supported formats: JPG, PNG, GIF. Maximum file size: 10MB. Photos will be saved to Google Drive.
            </p>
          </div>

          {/* Photos Grid */}
          <div className="space-y-4">
            <h3 className="font-medium">Uploaded Photos ({sign.photos.length})</h3>

            {sign.photos.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Camera className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p>No photos uploaded yet</p>
                <p className="text-sm">Upload photos to document the sign's condition and maintenance work</p>
              </div>
            ) : (
              <ScrollArea className="h-[400px]">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pr-4">
                  {sign.photos.map((photo) => (
                    <div key={photo.id} className="border rounded-lg overflow-hidden">
                      <div className="aspect-square relative group">
                        <img
                          src={photo.url || "/placeholder.svg"}
                          alt={photo.description || `${photo.type} photo`}
                          className="w-full h-full object-cover cursor-pointer"
                          onClick={() => setViewingPhoto(photo)}
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-2">
                            <Button size="sm" variant="secondary" onClick={() => setViewingPhoto(photo)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            {photo.driveWebViewLink && (
                              <Button size="sm" variant="secondary" onClick={() => handleOpenInDrive(photo)}>
                                <ExternalLink className="h-4 w-4" />
                              </Button>
                            )}
                            <Button size="sm" variant="secondary" onClick={() => handleDownloadPhoto(photo)}>
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDeletePhoto(photo.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <Badge className={getPhotoTypeColor(photo.type)}>
                            {photo.type.charAt(0).toUpperCase() + photo.type.slice(1)}
                          </Badge>
                          {photo.fileSize && (
                            <span className="text-xs text-muted-foreground">{formatFileSize(photo.fileSize)}</span>
                          )}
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
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>

      {/* Photo Viewer Dialog */}
      {viewingPhoto && (
        <Dialog open={!!viewingPhoto} onOpenChange={() => setViewingPhoto(null)}>
          <DialogContent className="sm:max-w-[90vw] sm:max-h-[90vh]">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>
                  {sign.name} - {viewingPhoto.type.charAt(0).toUpperCase() + viewingPhoto.type.slice(1)} Photo
                </span>
                <Badge className={getPhotoTypeColor(viewingPhoto.type)}>
                  {viewingPhoto.type.charAt(0).toUpperCase() + viewingPhoto.type.slice(1)}
                </Badge>
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div className="flex justify-center">
                <img
                  src={viewingPhoto.url || "/placeholder.svg"}
                  alt={viewingPhoto.description || `${viewingPhoto.type} photo`}
                  className="max-w-full max-h-[60vh] object-contain rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Uploaded:</span>
                  <p className="text-muted-foreground">{formatDate(viewingPhoto.timestamp)}</p>
                </div>
                {viewingPhoto.filename && (
                  <div>
                    <span className="font-medium">Filename:</span>
                    <p className="text-muted-foreground">{viewingPhoto.filename}</p>
                  </div>
                )}
                {viewingPhoto.fileSize && (
                  <div>
                    <span className="font-medium">File Size:</span>
                    <p className="text-muted-foreground">{formatFileSize(viewingPhoto.fileSize)}</p>
                  </div>
                )}
                {viewingPhoto.description && (
                  <div>
                    <span className="font-medium">Description:</span>
                    <p className="text-muted-foreground">{viewingPhoto.description}</p>
                  </div>
                )}
                {viewingPhoto.driveWebViewLink && (
                  <div className="col-span-2">
                    <span className="font-medium">Google Drive:</span>
                    <Button
                      variant="link"
                      className="h-auto p-0 text-blue-600"
                      onClick={() => handleOpenInDrive(viewingPhoto)}
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      View in Google Drive
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter>
              {viewingPhoto.driveWebViewLink && (
                <Button variant="outline" onClick={() => handleOpenInDrive(viewingPhoto)}>
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open in Drive
                </Button>
              )}
              <Button variant="outline" onClick={() => handleDownloadPhoto(viewingPhoto)}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              <Button variant="destructive" onClick={() => handleDeletePhoto(viewingPhoto.id)}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
              <DialogClose asChild>
                <Button>Close</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </Dialog>
  )
}
