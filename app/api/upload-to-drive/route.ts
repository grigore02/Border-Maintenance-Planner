import { type NextRequest, NextResponse } from "next/server"
import { google } from "googleapis"

const GOOGLE_DRIVE_FOLDER_ID = "199kwkrRWxsM1LxmKDukS9E6S5X_Dplkn"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const fileName = formData.get("fileName") as string
    const signName = formData.get("signName") as string
    const photoType = formData.get("photoType") as string

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Check for required environment variables
    if (!process.env.GOOGLE_DRIVE_CLIENT_EMAIL || !process.env.GOOGLE_DRIVE_PRIVATE_KEY) {
      return NextResponse.json(
        {
          error:
            "Google Drive credentials not configured. Please add GOOGLE_DRIVE_CLIENT_EMAIL and GOOGLE_DRIVE_PRIVATE_KEY environment variables.",
        },
        { status: 500 },
      )
    }

    // Set up Google Drive API authentication
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_DRIVE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_DRIVE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      },
      scopes: ["https://www.googleapis.com/auth/drive.file"],
    })

    const drive = google.drive({ version: "v3", auth })

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Create a unique filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const uniqueFileName = `${signName}_${photoType}_${timestamp}_${fileName}`

    // Upload file to Google Drive
    const response = await drive.files.create({
      requestBody: {
        name: uniqueFileName,
        parents: [GOOGLE_DRIVE_FOLDER_ID],
        description: `${photoType} photo for ${signName}`,
      },
      media: {
        mimeType: file.type,
        body: buffer,
      },
      fields: "id, webViewLink, webContentLink",
    })

    // Make the file publicly accessible (optional - remove if you want private files)
    await drive.permissions.create({
      fileId: response.data.id!,
      requestBody: {
        role: "reader",
        type: "anyone",
      },
    })

    // Get the file with updated permissions
    const fileData = await drive.files.get({
      fileId: response.data.id!,
      fields: "id, webViewLink, webContentLink, thumbnailLink",
    })

    return NextResponse.json({
      success: true,
      fileId: fileData.data.id,
      webViewLink: fileData.data.webViewLink,
      webContentLink: fileData.data.webContentLink,
      thumbnailLink: fileData.data.thumbnailLink,
    })
  } catch (error) {
    console.error("[v0] Error uploading to Google Drive:", error)
    return NextResponse.json(
      {
        error: "Failed to upload file to Google Drive",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
