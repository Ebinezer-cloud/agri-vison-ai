# 🌱 AgriVision AI – Smart Agriculture Intelligence

**AgriVision AI** is an AI-powered smart agriculture platform designed to help farmers monitor crop health, organize crop records, analyze plant images, and access intelligent agricultural guidance.

Combining Computer Vision, Machine Learning, and Groq-powered AI, AgriVision AI provides an interactive workspace for smarter agricultural decision-making.

---

## 🚀 Key Features

- **AI Crop Health Scanner** – Upload plant images for AI-assisted crop health screening.
- **Computer Vision Classification** – Uses a fine-tunable ResNet18 model for plant image classification.
- **Groq AI Agriculture Assistant** – Get intelligent agricultural guidance powered by Groq API.
- **Tamil & English Support** – Receive AI-generated explanations in English and Tamil.
- **Smart Dashboard** – Monitor crop scans, healthy predictions, potential issues, and crop records.
- **Crop Management** – Add, organize, view, and delete crop records.
- **AI Diagnosis Reports** – Get classification results, confidence scores, and AI-generated explanations.
- **Diagnosis History** – Access previously saved crop screening results.
- **Image Upload & Preview** – Upload JPG, PNG, and WEBP images with instant preview.
- **SQLite Database** – Store crop information and diagnosis records locally.
- **Responsive Interface** – Modern dashboard designed for desktop and mobile devices.
- **Windows Launcher** – Start the application using a simple `run.bat` file.
- **Model Fine-Tuning** – Train the ResNet18 classifier using your own labeled crop image dataset.

---

## 🧠 AI & Machine Learning

AgriVision AI combines two AI components:

### 1. Computer Vision – ResNet18

- PyTorch-based image classification.
- ImageNet-pretrained ResNet18 architecture.
- Custom crop dataset training.
- Image preprocessing and normalization.
- Top-3 prediction results.
- Model confidence scores.
- CPU and CUDA GPU support.

**Important:** A trained crop classifier checkpoint is not included in the repository. You must train the model using a labeled dataset before using the crop scanner.

### 2. Groq AI Assistant

- Powered by Groq API.
- Configurable language model.
- Agricultural question answering.
- Crop health explanations.
- General farming guidance.
- Tamil and English responses.
- AI-generated explanations based on preliminary classifier predictions.

---

## 🛠️ Technology Stack

| Category            | Technologies         |
| ------------------- | -------------------- |
| Frontend            | React 18, TypeScript |
| Styling             | Tailwind CSS, CSS    |
| Build Tool          | Vite                 |
| Charts              | Recharts             |
| Icons               | Lucide React         |
| Backend             | Python, FastAPI      |
| AI Integration      | Groq API             |
| Machine Learning    | PyTorch, Torchvision |
| Computer Vision     | ResNet18, Pillow     |
| Database            | SQLite, SQLAlchemy   |
| API Communication   | Axios                |
| Frontend Deployment | Vercel               |
| Backend Deployment  | Render               |

---

## 📂 Project Structure

```text
AgriVision-AI/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes.py
│   │   │
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── database.py
│   │   │
│   │   ├── ml/
│   │   │   ├── classifier.py
│   │   │   └── train.py
│   │   │
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── services.py
│   │
│   ├── models/
│   ├── uploads/
│   ├── requirements.txt
│   ├── requirements-ml.txt
│   ├── .env.example
│   └── render.yaml
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   ├── main.tsx
│   │   └── index.css
│   │
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── vercel.json
│
├── docs/
│   └── screenshots/
│
├── run.bat
├── README.md
└── LICENSE
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Python 3.10 or 3.11 (64-bit)
- Node.js 20 or newer
- npm
- Groq API Key

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/AgriVision-AI.git
```

```bash
cd AgriVision-AI
```

### 2. Configure Groq API

Navigate to the backend folder.

Copy:

```text
.env.example
```

Rename the copied file to:

```text
.env
```

Add your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile

DATABASE_URL=sqlite:///./agrivision.db
SECRET_KEY=your_secret_key

CORS_ORIGINS=http://localhost:5173
MAX_UPLOAD_SIZE_MB=10
UPLOAD_DIR=uploads
```

Get your API key:

[https://console.groq.com/keys](https://console.groq.com/keys)

**Security:** Never upload your `.env` file or expose your API key in frontend code.

### 3. Run the Application

For Windows users:

Simply double-click:

```text
run.bat
```

The launcher automatically:

- Creates the Python virtual environment.
- Installs backend dependencies.
- Installs frontend dependencies.
- Starts the FastAPI backend.
- Starts the React frontend.
- Opens the application in your browser.

### 4. Access the Application

| Service           | URL                                                      |
| ----------------- | -------------------------------------------------------- |
| Frontend          | [http://localhost:5173](http://localhost:5173)           |
| Backend           | [http://127.0.0.1:8000](http://127.0.0.1:8000)           |
| API Documentation | [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) |

Keep both terminal windows open while using the application.

---

## 🤖 Training Your Own Crop Classification Model

AgriVision AI includes a model training pipeline.

Organize your labeled dataset using this structure:

```text
backend/
└── datasets/
    └── plantvillage/
        ├── Tomato___healthy/
        ├── Tomato___Early_blight/
        ├── Potato___healthy/
        └── Potato___Early_blight/
```

Install machine learning dependencies:

```bash
cd backend

pip install -r requirements-ml.txt
```

Train the model:

```bash
python -m app.ml.train --data-dir datasets/plantvillage --epochs 8 --batch-size 32
```

After successful training, the model generates:

```text
backend/models/
├── agrivision_resnet18.pth
└── classes.json
```

Restart the backend to enable crop image classification.

**Note:** The training script requires at least two classes and ten images. More diverse, accurately labeled images are strongly recommended. Validate the model using separate real-world field images before relying on its predictions.

---

## 🔌 API Endpoints

| Method | Endpoint                      | Description                |
| ------ | ----------------------------- | -------------------------- |
| GET    | `/api/health`                 | Backend health status      |
| GET    | `/api/dashboard`              | Dashboard statistics       |
| GET    | `/api/crops`                  | Retrieve crop records      |
| POST   | `/api/crops`                  | Add a crop                 |
| DELETE | `/api/crops/{crop_id}`        | Delete a crop              |
| POST   | `/api/diagnosis/analyze`      | Analyze plant image        |
| GET    | `/api/diagnosis/history`      | Retrieve diagnosis history |
| POST   | `/api/ai/chat`                | Chat with Agri AI          |
| GET    | `/api/reports/{diagnosis_id}` | Retrieve diagnosis report  |

Interactive API documentation:

[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

---

## ☁️ Deployment

### Frontend – Vercel

1. Push your repository to GitHub.
2. Import the repository into Vercel.
3. Set the root directory to `frontend`.
4. Select Vite as the framework.
5. Set the build command to `npm run build`.
6. Set the output directory to `dist`.
7. Configure `VITE_API_BASE_URL` with your deployed backend URL.

### Backend – Render

1. Connect your GitHub repository to Render.
2. Create a Web Service.
3. Set the root directory to `backend`.
4. Configure the build command:

```bash
pip install -r requirements.txt
```

5. Configure the start command:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

6. Configure your environment variables:
   - `GROQ_API_KEY`
   - `GROQ_MODEL`
   - `SECRET_KEY`
   - `CORS_ORIGINS`

**Deployment note:** Configure persistent storage for SQLite data and uploaded images. Without persistent storage, local files may be lost during redeployment.

---

## 🔐 Responsible AI & Limitations

- AI predictions are preliminary, not confirmed diagnoses.
- Classification accuracy depends on the training dataset.
- Groq-generated explanations may contain inaccuracies.
- Internet connectivity is required for Groq-powered features.
- A trained classifier is required for image analysis.
- Important agricultural decisions should be verified with qualified agricultural experts.

---

## 🔮 Future Enhancements

- Real-time crop monitoring through IoT sensors.
- Weather-based agricultural recommendations.
- Soil health analysis.
- Advanced crop disease detection.
- Multi-crop classification support.
- Farm productivity analytics.
- Smart irrigation recommendations.
- Mobile application integration.

---

## 📜 License

This project is licensed under the **MIT License**.

See the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Ebinezer Jeba Samuel**

Aspiring Software Engineer | AI & ML Enthusiast | Full-Stack Developer

- GitHub: [https://github.com/Ebinezer-cloud](https://github.com/Ebinezer-cloud)
- LinkedIn: [https://www.linkedin.com/in/ebinezer-n-ab8b61392/](https://www.linkedin.com/in/ebinezer-n-ab8b61392/)
- LeetCode: [https://leetcode.com/u/6UPtksX3aM/](https://leetcode.com/u/6UPtksX3aM/)

---

\<p align="center">   🌱 \<b>AgriVision AI\</b>   \<br/>   Grow Smarter. Farm Better.   \<br/>   \<i>Building a smarter future for agriculture with AI.\</i> \</p>
