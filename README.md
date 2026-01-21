# Faculty Attestation

A secure platform for verifying and attesting faculty credentials, certifications, and professional qualifications.

## Features

- **Credential Submission**: Faculty members can submit credentials for verification
- **Instant Verification**: Verify credentials in real-time using credential IDs
- **Dashboard**: Track and manage all credential attestations
- **Secure Storage**: Cryptographically secured attestations

## Tech Stack

- React 19 with TypeScript
- Vite for fast development
- Tailwind CSS for styling
- React Router for navigation

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Project Structure

```
src/
├── components/     # Reusable UI components
│   ├── Navbar.tsx
│   └── Footer.tsx
├── pages/          # Page components
│   ├── Home.tsx
│   ├── Dashboard.tsx
│   ├── SubmitCredential.tsx
│   └── Verify.tsx
├── App.tsx         # Main app with routing
└── main.tsx        # Entry point
```
