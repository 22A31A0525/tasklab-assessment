# Image Table Extracter

A Chrome extension that allows you to easily extract images and tables from any web page and download them as organized ZIP files.

## Features

- **Extract Images**: Scan any webpage and download all images as a ZIP file
- **Extract Tables**: Convert HTML tables to CSV format and download as a ZIP file
- **Smart Naming**: Automatically generates meaningful filenames based on the webpage domain
- **One-Click Download**: Simple popup interface with two action buttons
- **Cross-Origin Support**: Works on any website with proper permissions

## Installation

### From Chrome Web Store (Coming Soon)

1. Visit the Chrome Web Store
2. Search for "Image Table Extracter"
3. Click "Add to Chrome"

### Manual Installation (Developer Mode)

1. Download or clone this repository
2. Run `npm install` to install dependencies
3. Run `npm run build` to build the extension
4. Open Chrome and go to `chrome://extensions/`
5. Enable "Developer mode" in the top right
6. Click "Load unpacked" and select the `dist` folder

## Usage

1. Navigate to any webpage containing images or tables
2. Click the extension icon in your browser toolbar
3. Choose "Download Images (.zip)" to extract all images from the page
4. Choose "Download Tables (.zip)" to extract all tables as CSV files
5. The ZIP file will be automatically downloaded with a filename based on the domain

## Development

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Setup

```bash
# Clone the repository
git clone <repository-url>
cd image-table-extracter

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Project Structure

```
src/
├── App.tsx          # Main popup component
├── content.ts       # Content script for webpage interaction
├── main.tsx         # React entry point
├── index.css        # Global styles
└── assets/          # Static assets

public/
├── manifest.json    # Chrome extension manifest
└── vite.svg        # Vite logo

vite.config.ts       # Vite configuration
tsconfig.json        # TypeScript configuration
```

## Technologies Used

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **JSZip** - ZIP file generation
- **Chrome Extension API** - Browser integration

## Permissions

The extension requires the following permissions:

- `activeTab` - To access the current tab's content
- `storage` - To store extension settings
- `downloads` - To initiate file downloads
