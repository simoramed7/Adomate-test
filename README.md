# Adomate Coding by SR - Professional Image Text Composer

A desktop-only, single-page image editing tool built with Next.js and TypeScript that enables users to upload PNG images and overlay them with fully customizable text.

## Features

- **PNG Image Upload**: Drag and drop or click to upload PNG images
- **Text Overlay**: Add multiple text layers with rich formatting options
- **Font Customization**: Access to all Google Fonts with fallback system fonts
- **Text Properties**: Font size, weight, style, color, opacity, alignment
- **Multi-line Text**: Support for line-height and letter-spacing
- **Interactive Editing**: Click-to-place text positioning
- **Undo/Redo**: 20-step history with visual indicators
- **Export Functionality**: Save as PNG with original dimensions
- **Keyboard Shortcuts**: Ctrl+Enter to save, Esc to cancel

## Setup and Run Instructions

### Prerequisites
- Node.js 18.0 or higher
- npm or yarn package manager

### Installation
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd adomate-coding-by-sr
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:3000`

### Build for Production
```bash
npm run build
npm start
```

### Available Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint for code quality
