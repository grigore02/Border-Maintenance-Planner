"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { SignData, SignStatus } from "@/types/sign-data"
import { MapPin, Navigation, Layers, ZoomOut, GitBranch, Ruler, ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import dynamic from "next/dynamic"

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(() => import("react-leaflet").then((mod) => mod.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import("react-leaflet").then((mod) => mod.TileLayer), { ssr: false })
const Marker = dynamic(() => import("react-leaflet").then((mod) => mod.Marker), { ssr: false })
const Popup = dynamic(() => import("react-leaflet").then((mod) => mod.Popup), { ssr: false })
const Polyline = dynamic(() => import("react-leaflet").then((mod) => mod.Polyline), { ssr: false })
const ZoomControl = dynamic(() => import("react-leaflet").then((mod) => mod.ZoomControl), { ssr: false })

interface MapViewProps {
  signs: SignData[]
  selectedSigns: string[]
  onToggleSelection: (id: string) => void
}

export default function MapView({ signs, selectedSigns, onToggleSelection }: MapViewProps) {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [selectedSign, setSelectedSign] = useState<SignData | null>(null)
  const [mapReady, setMapReady] = useState(false)
  const [mapCenter, setMapCenter] = useState<[number, number]>([45.9443, 25.0094]) // Default center (Romania)
  const [mapZoom, setMapZoom] = useState(7)
  const [mapKey, setMapKey] = useState(0) // Force map re-render when needed
  const [showPath, setShowPath] = useState(true)
  const [showDirectLine, setShowDirectLine] = useState(false)
  const [pathStats, setPathStats] = useState<{
    totalPathDistance: number // Sum of all segments (actual border path)
    directDistance: number // Straight line from first to last
    segments: Array<{ from: string; to: string; distance: number }>
    firstSign: string
    lastSign: string
  }>({ totalPathDistance: 0, directDistance: 0, segments: [], firstSign: "", lastSign: "" })

  // Calculate distance between two points using Haversine formula
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371000 // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180
    const φ2 = (lat2 * Math.PI) / 180
    const Δφ = ((lat2 - lat1) * Math.PI) / 180
    const Δλ = ((lon2 - lon1) * Math.PI) / 180

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return R * c // Distance in meters
  }

  // Sort signs by name to create a logical path
  const sortSignsForPath = (signs: SignData[]): SignData[] => {
    return [...signs].sort((a, b) => {
      // Extract numeric parts from sign names for better sorting
      const getNumericPart = (name: string) => {
        const match = name.match(/(\d+)/)
        return match ? Number.parseInt(match[1]) : 0
      }

      const aNum = getNumericPart(a.name)
      const bNum = getNumericPart(b.name)

      if (aNum !== bNum) {
        return aNum - bNum
      }

      // If numeric parts are the same, sort alphabetically
      return a.name.localeCompare(b.name)
    })
  }

  // Calculate path statistics
  useEffect(() => {
    const validSigns = signs.filter(
      (sign) =>
        sign.coordinates &&
        !isNaN(sign.coordinates.latitude) &&
        !isNaN(sign.coordinates.longitude) &&
        !(sign.coordinates.latitude === 0 && sign.coordinates.longitude === 0),
    )

    if (validSigns.length > 1) {
      const sortedSigns = sortSignsForPath(validSigns)
      const segments: Array<{ from: string; to: string; distance: number }> = []
      let totalPathDistance = 0

      // Calculate sum of all intermediate distances (actual border path)
      for (let i = 0; i < sortedSigns.length - 1; i++) {
        const currentSign = sortedSigns[i]
        const nextSign = sortedSigns[i + 1]

        const distance = calculateDistance(
          currentSign.coordinates.latitude,
          currentSign.coordinates.longitude,
          nextSign.coordinates.latitude,
          nextSign.coordinates.longitude,
        )

        segments.push({
          from: currentSign.name,
          to: nextSign.name,
          distance: distance,
        })

        totalPathDistance += distance
      }

      // Calculate direct distance from first to last sign (straight line)
      const firstSign = sortedSigns[0]
      const lastSign = sortedSigns[sortedSigns.length - 1]
      const directDistance = calculateDistance(
        firstSign.coordinates.latitude,
        firstSign.coordinates.longitude,
        lastSign.coordinates.latitude,
        lastSign.coordinates.longitude,
      )

      setPathStats({
        totalPathDistance,
        directDistance,
        segments,
        firstSign: firstSign.name,
        lastSign: lastSign.name,
      })

      console.log("Path calculation:", {
        totalPathDistance,
        directDistance,
        segments: segments.length,
        firstSign: firstSign.name,
        lastSign: lastSign.name,
      })
    } else {
      setPathStats({
        totalPathDistance: 0,
        directDistance: 0,
        segments: [],
        firstSign: "",
        lastSign: "",
      })
    }
  }, [signs])

  // Fix Leaflet icon issue
  useEffect(() => {
    // This is needed to fix the Leaflet default icon issue
    const loadLeaflet = async () => {
      if (typeof window !== "undefined") {
        const L = await import("leaflet")
        // @ts-ignore
        delete L.Icon.Default.prototype._getIconUrl
        // @ts-ignore
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
          iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
          shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        })
        setMapReady(true)
      }
    }

    loadLeaflet()

    // Import CSS dynamically
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    document.head.appendChild(link)

    return () => {
      document.head.removeChild(link)
    }
  }, [])

  // Calculate map bounds and center based on signs
  useEffect(() => {
    if (signs.length > 0) {
      // Filter out invalid coordinates (0,0 or NaN)
      const validSigns = signs.filter(
        (sign) =>
          sign.coordinates &&
          !isNaN(sign.coordinates.latitude) &&
          !isNaN(sign.coordinates.longitude) &&
          !(sign.coordinates.latitude === 0 && sign.coordinates.longitude === 0),
      )

      console.log("Valid signs for map centering:", validSigns.length, "out of", signs.length)

      if (validSigns.length > 0) {
        // Calculate bounds
        const latitudes = validSigns.map((sign) => sign.coordinates.latitude)
        const longitudes = validSigns.map((sign) => sign.coordinates.longitude)

        const minLat = Math.min(...latitudes)
        const maxLat = Math.max(...latitudes)
        const minLng = Math.min(...longitudes)
        const maxLng = Math.max(...longitudes)

        // Calculate center
        const centerLat = (minLat + maxLat) / 2
        const centerLng = (minLng + maxLng) / 2

        // Calculate appropriate zoom level based on bounds
        const latDiff = maxLat - minLat
        const lngDiff = maxLng - minLng
        const maxDiff = Math.max(latDiff, lngDiff)

        let zoom = 10
        if (maxDiff < 0.01)
          zoom = 15 // Very close signs
        else if (maxDiff < 0.05)
          zoom = 13 // Close signs
        else if (maxDiff < 0.1)
          zoom = 12 // Nearby signs
        else if (maxDiff < 0.5)
          zoom = 10 // Regional signs
        else if (maxDiff < 1)
          zoom = 9 // Wide area
        else zoom = 8 // Very wide area

        setMapCenter([centerLat, centerLng])
        setMapZoom(zoom)
        setMapKey((prev) => prev + 1) // Force map re-render
      }
    }
  }, [signs])

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
          setUserLocation(newLocation)
          setMapCenter([newLocation.lat, newLocation.lng])
          setMapZoom(13)
          setMapKey((prev) => prev + 1) // Force map re-render
        },
        (error) => {
          console.error("Error getting location:", error)
          alert("Could not get your location. Please check location permissions.")
        },
      )
    } else {
      alert("Geolocation is not supported by this browser.")
    }
  }

  const fitAllSigns = () => {
    if (signs.length > 0) {
      const validSigns = signs.filter(
        (sign) =>
          sign.coordinates &&
          !isNaN(sign.coordinates.latitude) &&
          !isNaN(sign.coordinates.longitude) &&
          !(sign.coordinates.latitude === 0 && sign.coordinates.longitude === 0),
      )

      if (validSigns.length > 0) {
        const latitudes = validSigns.map((sign) => sign.coordinates.latitude)
        const longitudes = validSigns.map((sign) => sign.coordinates.longitude)

        const minLat = Math.min(...latitudes)
        const maxLat = Math.max(...latitudes)
        const minLng = Math.min(...longitudes)
        const maxLng = Math.max(...longitudes)

        const centerLat = (minLat + maxLat) / 2
        const centerLng = (minLng + maxLng) / 2

        const latDiff = maxLat - minLat
        const lngDiff = maxLng - minLng
        const maxDiff = Math.max(latDiff, lngDiff)

        let zoom = 10
        if (maxDiff < 0.01) zoom = 15
        else if (maxDiff < 0.05) zoom = 13
        else if (maxDiff < 0.1) zoom = 12
        else if (maxDiff < 0.5) zoom = 10
        else if (maxDiff < 1) zoom = 9
        else zoom = 8

        setMapCenter([centerLat, centerLng])
        setMapZoom(zoom)
        setMapKey((prev) => prev + 1)
      }
    }
  }

  const formatDistance = (meters: number): string => {
    if (meters < 1000) {
      return `${Math.round(meters)} m`
    } else {
      return `${(meters / 1000).toFixed(2)} km`
    }
  }

  const getStatusColor = (status: SignStatus) => {
    switch (status) {
      case "buna":
        return "text-green-500"
      case "deteriorata":
        return "text-yellow-500"
      case "lipsa":
        return "text-red-500"
      case "inclinata":
        return "text-orange-500"
      case "rasturnata":
        return "text-purple-500"
      case "ingropata":
        return "text-blue-500"
      case "deplasata":
        return "text-indigo-500"
      default:
        return "text-gray-500"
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

  const handleMarkerClick = (sign: SignData) => {
    setSelectedSign(sign)
    onToggleSelection(sign.id)
  }

  // Filter out signs with invalid coordinates for display
  const validSigns = signs.filter(
    (sign) =>
      sign.coordinates &&
      !isNaN(sign.coordinates.latitude) &&
      !isNaN(sign.coordinates.longitude) &&
      !(sign.coordinates.latitude === 0 && sign.coordinates.longitude === 0),
  )

  const invalidSigns = signs.filter(
    (sign) =>
      !sign.coordinates ||
      isNaN(sign.coordinates.latitude) ||
      isNaN(sign.coordinates.longitude) ||
      (sign.coordinates.latitude === 0 && sign.coordinates.longitude === 0),
  )

  // Create path coordinates for the polyline (connecting consecutive signs)
  const sortedSigns = sortSignsForPath(validSigns)
  const pathCoordinates = sortedSigns.map((sign) => [sign.coordinates.latitude, sign.coordinates.longitude]) as [
    number,
    number,
  ][]

  // Create direct line coordinates (first to last sign only)
  const directLineCoordinates =
    sortedSigns.length > 1
      ? [
          [sortedSigns[0].coordinates.latitude, sortedSigns[0].coordinates.longitude],
          [
            sortedSigns[sortedSigns.length - 1].coordinates.latitude,
            sortedSigns[sortedSigns.length - 1].coordinates.longitude,
          ],
        ]
      : []

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3">
        <div>
          <h2 className="text-xl md:text-2xl font-bold">Map View</h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Showing {validSigns.length} signs on map
            {invalidSigns.length > 0 && (
              <span className="text-orange-600"> ({invalidSigns.length} signs have invalid coordinates)</span>
            )}
          </p>
          {pathStats.totalPathDistance > 0 && (
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mt-1">
              <div className="flex items-center gap-2">
                <Ruler className="h-4 w-4 text-blue-600" />
                <span className="text-xs md:text-sm font-medium text-blue-600">
                  Border path: {formatDistance(pathStats.totalPathDistance)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ArrowRight className="h-4 w-4 text-gray-600" />
                <span className="text-xs md:text-sm text-gray-600">
                  Direct: {formatDistance(pathStats.directDistance)}
                </span>
              </div>
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 md:flex gap-2">
          <Button variant="outline" size="sm" onClick={getUserLocation} className="w-full md:w-auto bg-transparent">
            <Navigation className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">My Location</span>
            <span className="md:hidden text-xs">Location</span>
          </Button>
          <Button variant="outline" size="sm" onClick={fitAllSigns} className="w-full md:w-auto bg-transparent">
            <ZoomOut className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">Fit All Signs</span>
            <span className="md:hidden text-xs">Fit All</span>
          </Button>
          <Button
            variant={showPath ? "default" : "outline"}
            size="sm"
            onClick={() => setShowPath(!showPath)}
            className="w-full md:w-auto"
          >
            <GitBranch className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">{showPath ? "Hide" : "Show"} Path</span>
            <span className="md:hidden text-xs">Path</span>
          </Button>
          <Button
            variant={showDirectLine ? "default" : "outline"}
            size="sm"
            onClick={() => setShowDirectLine(!showDirectLine)}
            className="w-full md:w-auto"
          >
            <ArrowRight className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">Direct Line</span>
            <span className="md:hidden text-xs">Direct</span>
          </Button>
          <Button variant="outline" size="sm" className="w-full md:w-auto col-span-2 md:col-span-1 bg-transparent">
            <Layers className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">Layers</span>
            <span className="md:hidden text-xs">Layers</span>
          </Button>
        </div>
      </div>

      {invalidSigns.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-md p-3">
          <h4 className="font-medium text-orange-800 mb-2">Signs with Invalid Coordinates:</h4>
          <div className="text-sm text-orange-700">
            {invalidSigns.map((sign) => (
              <div key={sign.id} className="mb-1">
                <strong>{sign.name}</strong>: {sign.coordinates?.latitude || 0}, {sign.coordinates?.longitude || 0}
              </div>
            ))}
          </div>
          <p className="text-xs text-orange-600 mt-2">
            These signs are not displayed on the map. Please check their coordinate data.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-3">
          <Card className="h-[500px] relative overflow-hidden">
            {mapReady && (
              <MapContainer
                key={mapKey} // Force re-render when key changes
                center={mapCenter}
                zoom={mapZoom}
                style={{ height: "100%", width: "100%" }}
                zoomControl={false}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <ZoomControl position="bottomright" />

                {/* Draw path between consecutive signs (actual border path) */}
                {showPath && pathCoordinates.length > 1 && (
                  <Polyline positions={pathCoordinates} color="#3b82f6" weight={3} opacity={0.7} dashArray="5, 10" />
                )}

                {/* Draw direct line from first to last sign */}
                {showDirectLine && directLineCoordinates.length > 1 && (
                  <Polyline positions={directLineCoordinates} color="#ef4444" weight={2} opacity={0.8} />
                )}

                {validSigns.map((sign) => (
                  <Marker
                    key={sign.id}
                    position={[sign.coordinates.latitude, sign.coordinates.longitude]}
                    eventHandlers={{
                      click: () => handleMarkerClick(sign),
                    }}
                  >
                    <Popup>
                      <div className="p-1">
                        <h3 className="font-bold">{sign.name}</h3>
                        <p className="text-sm">Type: {sign.type === "primary" ? "Primary" : "Secondary"}</p>
                        <p className="text-sm">Status: {getStatusText(sign.status)}</p>
                        <p className="text-sm">
                          Coordinates: {sign.coordinates.latitude.toFixed(6)}, {sign.coordinates.longitude.toFixed(6)}
                        </p>
                      </div>
                    </Popup>
                  </Marker>
                ))}

                {userLocation && (
                  <Marker position={[userLocation.lat, userLocation.lng]}>
                    <Popup>Your location</Popup>
                  </Marker>
                )}
              </MapContainer>
            )}

            <div className="absolute top-4 right-4 bg-background/90 p-2 rounded-md z-[1000]">
              <div className="text-xs font-medium mb-1">Status Borne</div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-xs">Bună</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-xs">Deteriorată</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-xs">Lipsă</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span className="text-xs">Înclinată</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                  <span className="text-xs">Răsturnată</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-xs">Îngropată</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-indigo-500"></div>
                  <span className="text-xs">Deplasată</span>
                </div>
              </div>
            </div>

            {/* Debug info overlay */}
            <div className="absolute bottom-4 left-4 bg-background/90 p-2 rounded-md z-[1000] text-xs">
              <div>
                Center: {mapCenter[0].toFixed(4)}, {mapCenter[1].toFixed(4)}
              </div>
              <div>Zoom: {mapZoom}</div>
              <div>
                Valid signs: {validSigns.length}/{signs.length}
              </div>
              {pathStats.totalPathDistance > 0 && (
                <div>
                  <div className="text-blue-600 font-medium">Path: {formatDistance(pathStats.totalPathDistance)}</div>
                  <div className="text-red-600">Direct: {formatDistance(pathStats.directDistance)}</div>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div>
          <Card className="h-[500px]">
            <CardContent className="p-4">
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium mb-3">Distance Measurements</h3>
                  {pathStats.totalPathDistance > 0 ? (
                    <div className="space-y-3">
                      {/* Border Path Distance */}
                      <div className="bg-blue-50 p-3 rounded-md">
                        <div className="text-sm text-blue-600 font-medium">Border Path Length</div>
                        <div className="text-lg font-bold text-blue-800">
                          {formatDistance(pathStats.totalPathDistance)}
                        </div>
                        <div className="text-xs text-blue-600">
                          Sum of {pathStats.segments.length} segments between consecutive signs
                        </div>
                      </div>

                      {/* Direct Distance */}
                      <div className="bg-gray-50 p-3 rounded-md">
                        <div className="text-sm text-gray-600 font-medium">Direct Distance</div>
                        <div className="text-lg font-bold text-gray-800">
                          {formatDistance(pathStats.directDistance)}
                        </div>
                        <div className="text-xs text-gray-600">
                          Straight line: {pathStats.firstSign} → {pathStats.lastSign}
                        </div>
                      </div>

                      {/* Comparison */}
                      <div className="bg-yellow-50 p-3 rounded-md">
                        <div className="text-sm text-yellow-700 font-medium">Path vs Direct</div>
                        <div className="text-sm text-yellow-800">
                          Border path is{" "}
                          {((pathStats.totalPathDistance / pathStats.directDistance - 1) * 100).toFixed(1)}% longer than
                          direct line
                        </div>
                      </div>

                      <div className="space-y-1 max-h-[180px] overflow-y-auto">
                        <div className="text-sm font-medium">Individual Segments:</div>
                        {pathStats.segments.map((segment, index) => (
                          <div key={index} className="text-xs bg-gray-50 p-2 rounded">
                            <div className="font-medium">
                              {segment.from} → {segment.to}
                            </div>
                            <div className="text-gray-600">{formatDistance(segment.distance)}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-muted-foreground text-sm">Need at least 2 signs to calculate distances.</div>
                  )}
                </div>

                <div>
                  <h3 className="font-medium mb-3">Selected Signs</h3>
                  {selectedSigns.length === 0 ? (
                    <div className="text-muted-foreground text-sm">
                      No signs selected. Click on a sign on the map to select it.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[120px] overflow-y-auto pr-2">
                      {signs
                        .filter((sign) => selectedSigns.includes(sign.id))
                        .map((sign) => (
                          <div
                            key={sign.id}
                            className="border rounded-md p-2 cursor-pointer hover:bg-muted/50"
                            onClick={() => setSelectedSign(sign)}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <div className="font-medium text-sm">{sign.name}</div>
                              <Badge variant={sign.type === "primary" ? "default" : "secondary"} className="text-xs">
                                {sign.type === "primary" ? "Primary" : "Secondary"}
                              </Badge>
                            </div>

                            <div className="flex items-center text-xs text-muted-foreground">
                              <MapPin className="h-3 w-3 mr-1" />
                              {sign.coordinates.latitude.toFixed(4)}, {sign.coordinates.longitude.toFixed(4)}
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {selectedSign && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium">Sign Details: {selectedSign.name}</h3>
              <Badge variant={selectedSign.type === "primary" ? "default" : "secondary"}>
                {selectedSign.type === "primary" ? "Primary" : "Secondary"}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Coordinates</div>
                <div className="font-medium">
                  {selectedSign.coordinates.latitude.toFixed(6)}, {selectedSign.coordinates.longitude.toFixed(6)}
                </div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Dimensions</div>
                <div className="font-medium">
                  {selectedSign.dimensions.length}×{selectedSign.dimensions.width}×{selectedSign.dimensions.height} cm
                </div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Status</div>
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-2 ${getStatusColor(selectedSign.status)}`}></div>
                  <span className="font-medium">{getStatusText(selectedSign.status)}</span>
                </div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Maintenance Action</div>
                <div className="font-medium">
                  {selectedSign.maintenanceAction
                    .split("_")
                    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(" ")}
                </div>
              </div>

              {selectedSign.notes && (
                <div className="col-span-2">
                  <div className="text-sm text-muted-foreground mb-1">Notes</div>
                  <div className="text-sm">{selectedSign.notes}</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
