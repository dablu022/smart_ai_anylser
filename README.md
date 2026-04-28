# Smart AI Resume Analyzer Pro

A full-stack, production-ready SaaS application for AI-powered semantic resume analysis and job matching.

## Tech Stack
- **Frontend**: Next.js (App Router), React, Tailwind CSS, Framer Motion, Chart.js
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **AI Integration**: Google Gemini API
- **Authentication**: JWT (JSON Web Tokens)

## Project Structure
- `/client`: Next.js frontend
- `/server`: Node.js Express backend

## Features
- **Semantic Resume Analysis**: Understands context, not just keyword matching.
- **Job Description Match**: Compares resume directly against a job description.
- **Smart Suggestions Engine**: AI rewrites weak sentences into impact-driven achievements.
- **Score & Heatmap View**: Visualizes your resume's strengths and weaknesses.
- **AI Chat Assistant**: Ask questions directly to your resume data context.
- **Authentication**: Secure login/signup system.

## Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB installed (or MongoDB Atlas cluster)
- Google Gemini API Key

### Backend Setup
1. Navigate to `/server`
2. Run `npm install`
3. Create a `.env` file based on `.env.example`
4. Run `npm run dev` to start the backend server

### Frontend Setup
1. Navigate to `/client`
2. Run `npm install`
3. Run `npm run dev` to start the frontend application

## Deployment
- **Frontend**: Designed for seamless deployment on Vercel.
- **Backend**: Can be deployed on Render, Railway, or Heroku.
- **Database**: Use MongoDB Atlas for production.
