# Images Directory

This directory contains static images used throughout the GeminiCore application.

## Usage

Images in this directory can be referenced in your Next.js components using:

```tsx
import Image from 'next/image';

<Image 
  src="/images/your-image.png" 
  alt="Description" 
  width={500} 
  height={300} 
/>
```

Or with a regular img tag:

```tsx
<img src="/images/your-image.png" alt="Description" />
```

## Organization

Consider organizing images by category:
- `/images/logos/` - Company and product logos
- `/images/departments/` - Department-specific images
- `/images/icons/` - Icon files
- `/images/backgrounds/` - Background images
- `/images/avatars/` - User avatars and profile pictures

## Supported Formats

- PNG
- JPG/JPEG
- SVG
- WebP
- GIF
