# Job Application Tracker with Resume Parser

A comprehensive full-stack application for managing job applications with AI-powered resume parsing capabilities.

## 🚀 Quick Start

### Backend Setup
\`\`\`bash
cd backend
pip install -r requirements.txt
python -m spacy download en_core_web_sm
uvicorn main:app --reload
\`\`\`

### Frontend Setup
\`\`\`bash
npm install
npm run dev
\`\`\`

## 🛠️ Tech Stack

- **Backend:** FastAPI (Python)
- **Database:** MongoDB
- **NLP:** PyPDF2, spaCy
- **Frontend:** React (Next.js)
- **UI:** shadcn/ui + Tailwind CSS
- **Deployment:** Render + GitHub CI/CD

## ✨ Features

- 🤖 AI-powered resume parsing with PyPDF2 and spaCy
- 📊 Comprehensive job application tracking
- 📈 Analytics dashboard with insights
- 🔍 Advanced search and filtering
- 📱 Responsive design
- 🚀 Production-ready deployment

## 📖 Documentation

See [PROJECT_DOCUMENTATION.html](./PROJECT_DOCUMENTATION.html) for complete project documentation.

## 🔧 Environment Variables

\`\`\`env
MONGODB_URL=mongodb+srv://user:pass@cluster.mongodb.net/jobtracker
SECRET_KEY=your-secret-key
NEXT_PUBLIC_API_URL=http://localhost:8000
\`\`\`

## 🧪 Testing

\`\`\`bash
# Backend tests
cd backend && pytest tests/ -v

# Frontend tests
npm test
\`\`\`

## 📄 License

MIT License - see LICENSE file for details.
