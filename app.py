from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from dotenv import load_dotenv
import httpx
import google.generativeai as genai

load_dotenv()

app = FastAPI(title="AirGuard AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

# Mock air quality data (replace with real API)
mock_aqi_data = {
    "aqi": 85,
    "pm25": 25.4,
    "pm10": 45.2,
    "co": 0.5,
    "no2": 32.1,
    "o3": 60.3,
    "location": "Current Location",
    "color": "yellow",
    "health": "Moderate"
}

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/dashboard", response_class=HTMLResponse)
async def dashboard(request: Request):
    return templates.TemplateResponse("dashboard.html", {"request": request, "data": mock_aqi_data})

@app.get("/map", response_class=HTMLResponse)
async def map_page(request: Request):
    return templates.TemplateResponse("map.html", {"request": request})

@app.get("/ai-chat", response_class=HTMLResponse)
async def ai_chat(request: Request):
    return templates.TemplateResponse("ai.html", {"request": request})

@app.get("/prediction", response_class=HTMLResponse)
async def prediction(request: Request):
    return templates.TemplateResponse("prediction.html", {"request": request})

@app.get("/alerts", response_class=HTMLResponse)
async def alerts(request: Request):
    return templates.TemplateResponse("alerts.html", {"request": request})

@app.get("/tech", response_class=HTMLResponse)
async def tech(request: Request):
    return templates.TemplateResponse("tech.html", {"request": request})

@app.get("/health", response_class=HTMLResponse)
async def health(request: Request):
    data = mock_aqi_data
    return templates.TemplateResponse("health.html", {"request": request, "data": data})

@app.get("/api/airquality")
async def get_airquality():
    # Mock - replace with OpenAQ API
    return mock_aqi_data

@app.post("/api/chat")
async def chat(request: Request):
    user_message = await request.json()
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    if not gemini_api_key:
        return {"error": "Gemini API key not set"}
    genai.configure(api_key=gemini_api_key)
    model = genai.GenerativeModel('gemini-1.5-flash')
    response = model.generate_content(f"Air quality context: AQI {mock_aqi_data['aqi']}. User: {user_message['message']}")
    return {"response": response.text}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

