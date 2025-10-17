# Google Drive Integration Setup

This app uploads photos to Google Drive. Follow these steps to configure the integration:

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google Drive API** for your project

## Step 2: Create a Service Account

1. In Google Cloud Console, go to **IAM & Admin** > **Service Accounts**
2. Click **Create Service Account**
3. Give it a name (e.g., "Border Maintenance Photos")
4. Click **Create and Continue**
5. Skip the optional steps and click **Done**

## Step 3: Create Service Account Key

1. Click on the service account you just created
2. Go to the **Keys** tab
3. Click **Add Key** > **Create New Key**
4. Select **JSON** format
5. Click **Create** - this will download a JSON file

## Step 4: Share Google Drive Folder with Service Account

1. Open the JSON file you downloaded
2. Copy the `client_email` value (looks like: `your-service@project.iam.gserviceaccount.com`)
3. Go to your Google Drive folder: https://drive.google.com/drive/folders/199kwkrRWxsM1LxmKDukS9E6S5X_Dplkn
4. Click **Share**
5. Paste the service account email
6. Give it **Editor** permissions
7. Click **Send**

## Step 5: Add Environment Variables

Add these environment variables to your project:

### From the JSON file:

- `GOOGLE_DRIVE_CLIENT_EMAIL` - Copy the `client_email` value
- `GOOGLE_DRIVE_PRIVATE_KEY` - Copy the `private_key` value (including the `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----` parts)

### In Vercel (or your hosting platform):

1. Go to your project settings
2. Navigate to **Environment Variables**
3. Add both variables:
   - Name: `GOOGLE_DRIVE_CLIENT_EMAIL`
   - Value: (paste the client_email from JSON)
   
   - Name: `GOOGLE_DRIVE_PRIVATE_KEY`
   - Value: (paste the private_key from JSON - keep it as one line or use \n for line breaks)

### For local development (.env.local):

Create a `.env.local` file in your project root:

\`\`\`env
GOOGLE_DRIVE_CLIENT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_DRIVE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour\nPrivate\nKey\nHere\n-----END PRIVATE KEY-----\n"
\`\`\`

## Step 6: Test the Integration

1. Restart your development server
2. Go to the Photos section
3. Try uploading a photo
4. Check your Google Drive folder to confirm the photo was uploaded

## Troubleshooting

- **403 Error**: Make sure you shared the folder with the service account email
- **401 Error**: Check that your private key is correctly formatted with `\n` for line breaks
- **File not appearing**: Verify the folder ID in the code matches your folder ID (199kwkrRWxsM1LxmKDukS9E6S5X_Dplkn)

## Security Notes

- Never commit the JSON key file or `.env.local` to version control
- Add `.env.local` to your `.gitignore` file
- Keep your service account credentials secure
- The uploaded photos will be publicly accessible (anyone with the link can view)
