# PharmaLink - Your Health Companion

PharmaLink is a comprehensive Next.js application designed to streamline health management for users and provide a robust portal for pharmacies. It features AI-powered prescription scanning, medication management, pharmacy locators, and more.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (with React)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **AI/Generative**: [Google's Genkit](https://firebase.google.com/docs/genkit)
- **Backend & Database**: [Firebase Authentication](https://firebase.google.com/docs/auth) & [Firestore](https://firebase.google.com/docs/firestore)

## Project Structure

- `src/app/(main)`: Main application routes for authenticated users (e.g., dashboard, prescriptions).
- `src/app/pharmacy`: Routes for the separate Pharmacy Portal interface.
- `src/components`: Shared React components, including UI components from ShadCN.
- `src/ai/flows`: All server-side Genkit AI flows that power the application's smart features.
- `src/lib`: Core utility files, including Firebase configuration (`firebase.ts`) and Firestore database functions (`firestore.ts`).
- `src/context`: React context providers for managing global state like authentication and theme.

## Getting Started

Follow these instructions to get a local copy up and running.

### Prerequisites

- Node.js (v18 or newer recommended)
- npm, yarn, or pnpm

### Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/pharmalink.git
    cd pharmalink
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Configure Environment Variables:**
    - Create a `.env` file in the root of the project by copying the sample file:
      ```bash
      cp .env.sample .env
      ```
    - Open the `.env` file and add your credentials.
    - You will need to create a Firebase project to get the `NEXT_PUBLIC_FIREBASE_*` variables.
    - You will need a Google AI API key (for Gemini) from [Google AI Studio](https://aistudio.google.com/app/apikey) for the `GEMINI_API_KEY` variable.

4.  **Run the Development Server:**
    The application uses Genkit for its AI features, which runs as a separate process.

    - In one terminal, start the Genkit server:
      ```bash
      npm run genkit:watch
      ```
    - In a second terminal, start the Next.js development server:
      ```bash
      npm run dev
      ```

5.  **Open the app:**
    Open [http://localhost:3000](http://localhost:3000) in your browser to see the running application.
