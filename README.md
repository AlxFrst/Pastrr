# 🚀 PasteBin Clone - Modern Code Sharing Platform

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-15.5-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**A beautiful, modern, and feature-rich code sharing platform built with Next.js 15**

[Demo](#-demo) • [Features](#-features) • [Installation](#-installation) • [Docker](#-docker) • [API](#-api-documentation)

<img src="https://raw.githubusercontent.com/yourusername/pastebin-clone/main/public/demo.gif" alt="Demo" width="800"/>

</div>

---

## ✨ Features

### 🎨 Modern UI/UX
- **Elegant Animations**: Smooth notepad-style intro animation that transforms into code
- **Dark/Light Mode**: Seamless theme switching with system preference detection
- **Responsive Design**: Perfect experience on all devices
- **Vercel-style Design**: Clean, minimalist interface inspired by modern web standards

### 📝 Advanced Code Editing
- **Monaco Editor Integration**: VS Code's editor in your browser
- **Multi-file Support**: Create and manage multiple files in a single paste
- **Syntax Highlighting**: Support for 100+ programming languages
- **Smart Language Detection**: 
  - Automatic detection from file content
  - Filename-based detection (e.g., `poetry.lock` → TOML)
  - Manual language selection

### 🔥 Powerful Features
- **Version Control**: Track paste versions with parent-child relationships
- **Burn After Reading**: Self-destruct pastes after first view
- **Password Protection**: Secure your sensitive code snippets
- **Expiration Settings**: Auto-delete after specified time
- **Clone & Fork**: Build upon existing pastes
- **Download Support**: Export pastes with correct file extensions
- **Recent Activity**: Browse public pastes (password-protected excluded)

### 🛡️ Security & Privacy
- **Client-side Encryption Option**: End-to-end encryption for sensitive data
- **Private Pastes**: Keep your code hidden from public view
- **Secure Storage**: File-based persistence with proper access controls
- **No Tracking**: Privacy-focused, no analytics or user tracking

### 🎯 Developer Experience
- **RESTful API**: Full API for programmatic access
- **Docker Support**: One-command deployment
- **High Performance**: Optimized Next.js 15 with App Router
- **SEO Optimized**: Meta tags and OpenGraph support

## 📸 Screenshots

<div align="center">
<table>
<tr>
<td><img src="https://raw.githubusercontent.com/yourusername/pastebin-clone/main/public/screenshot1.png" alt="Home" width="400"/></td>
<td><img src="https://raw.githubusercontent.com/yourusername/pastebin-clone/main/public/screenshot2.png" alt="Editor" width="400"/></td>
</tr>
<tr>
<td><img src="https://raw.githubusercontent.com/yourusername/pastebin-clone/main/public/screenshot3.png" alt="Multi-file" width="400"/></td>
<td><img src="https://raw.githubusercontent.com/yourusername/pastebin-clone/main/public/screenshot4.png" alt="View" width="400"/></td>
</tr>
</table>
</div>

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm/yarn/pnpm
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/pastebin-clone.git
cd pastebin-clone

# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🐳 Docker

### Using Docker Compose (Recommended)

```bash
# Start the application
docker-compose up -d

# Stop the application
docker-compose down

# View logs
docker-compose logs -f
```

### Using Docker directly

```bash
# Build the image
docker build -t pastebin-clone .

# Run the container
docker run -d \
  -p 3000:3000 \
  -v paste-data:/app/.pastes \
  --name pastebin-clone \
  pastebin-clone
```

## 📚 API Documentation

### Create a Paste

```http
POST /api/pastes
Content-Type: application/json

{
  "title": "My Code",
  "content": "console.log('Hello World');",
  "language": "javascript",
  "password": "optional",
  "burnAfterReading": false,
  "expiresIn": "1h"
}
```

### Get a Paste

```http
GET /api/pastes/{id}
```

### Get Recent Pastes

```http
GET /api/pastes/recent?limit=10
```

### Delete a Paste

```http
DELETE /api/pastes/{id}
```

## 🛠️ Tech Stack

<table>
<tr>
<td align="center" width="96">
<img src="https://raw.githubusercontent.com/github/explore/80688e429a7d4ef2fca1e82350fe8e3517d3494d/topics/react/react.png" width="48" height="48" alt="React" />
<br>React 18
</td>
<td align="center" width="96">
<img src="https://raw.githubusercontent.com/github/explore/28b02bbc9ad9f7a503c43775aebeb515dc2da5fc/topics/nextjs/nextjs.png" width="48" height="48" alt="Next.js" />
<br>Next.js 15
</td>
<td align="center" width="96">
<img src="https://raw.githubusercontent.com/github/explore/80688e429a7d4ef2fca1e82350fe8e3517d3494d/topics/tailwind/tailwind.png" width="48" height="48" alt="Tailwind" />
<br>Tailwind CSS
</td>
<td align="center" width="96">
<img src="https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/www/public/android-chrome-192x192.png" width="48" height="48" alt="shadcn/ui" />
<br>shadcn/ui
</td>
</tr>
<tr>
<td align="center" width="96">
<img src="https://raw.githubusercontent.com/microsoft/monaco-editor/main/website/playground/monaco-editor.svg" width="48" height="48" alt="Monaco" />
<br>Monaco Editor
</td>
<td align="center" width="96">
<img src="https://raw.githubusercontent.com/github/explore/80688e429a7d4ef2fca1e82350fe8e3517d3494d/topics/nodejs/nodejs.png" width="48" height="48" alt="Node.js" />
<br>Node.js
</td>
<td align="center" width="96">
<img src="https://raw.githubusercontent.com/github/explore/80688e429a7d4ef2fca1e82350fe8e3517d3494d/topics/docker/docker.png" width="48" height="48" alt="Docker" />
<br>Docker
</td>
<td align="center" width="96">
<img src="https://raw.githubusercontent.com/react-syntax-highlighter/react-syntax-highlighter/master/demo/logo.png" width="48" height="48" alt="Syntax" />
<br>Syntax Highlighter
</td>
</tr>
</table>

## 📁 Project Structure

```
pastebinclone/
├── app/                    # Next.js 15 App Router
│   ├── api/               # API routes
│   ├── paste/[id]/        # Dynamic paste viewing
│   └── page.js            # Homepage
├── components/            # React components
│   ├── code-editor.jsx   # Monaco editor wrapper
│   ├── multi-file-editor.jsx # Multi-file support
│   └── navbar.jsx        # Navigation
├── lib/                   # Utilities
│   ├── paste-storage.js  # File-based storage
│   ├── language-detector.js # Auto-detection
│   └── filename-detector.js # Filename parsing
├── public/                # Static assets
└── styles/               # Global styles
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting PR

## 📝 Environment Variables

Create a `.env.local` file for local development:

```env
# Optional: Add your environment variables here
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_MAX_FILE_SIZE=10485760
NEXT_PUBLIC_MAX_FILES=10
```

## 🚦 Roadmap

- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] User authentication & accounts
- [ ] Real-time collaboration
- [ ] Syntax linting & formatting
- [ ] API rate limiting
- [ ] Webhooks & integrations
- [ ] Mobile apps (React Native)
- [ ] CLI tool
- [ ] Browser extensions
- [ ] Embeddable widgets

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [Vercel](https://vercel.com/) - For design inspiration
- [shadcn/ui](https://ui.shadcn.com/) - For beautiful components
- [Monaco Editor](https://microsoft.github.io/monaco-editor/) - For the code editor
- [Tailwind CSS](https://tailwindcss.com/) - For styling

## 💖 Support

If you find this project useful, please consider:

- ⭐ Starring the repository
- 🐛 Reporting bugs
- 💡 Suggesting new features
- 📖 Improving documentation
- 👥 Sharing with others

<div align="center">

**[⬆ back to top](#-pastebin-clone---modern-code-sharing-platform)**

Made with ❤️ by [Your Name](https://github.com/yourusername)

</div>