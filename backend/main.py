import os
import google.generativeai as genai
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import PyPDF2
import io
import json

# Load environment variables (for the API key)
load_dotenv()

# Configure the Gemini API
api_key = os.getenv("GOOGLE_API_KEY")
if not api_key:
    raise ValueError("API key not found. Please set GOOGLE_API_KEY in your .env file.")
genai.configure(api_key=api_key)

# Initialize FastAPI app
app = FastAPI(title="Resume Parser API")

# Configure CORS (Cross-Origin Resource Sharing)
# This allows our frontend to communicate with this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Set up the Gemini model
generation_config = {
    "temperature": 0.2,
    "top_p": 1,
    "top_k": 1,
    "max_output_tokens": 2048,
}
model = genai.GenerativeModel(
    model_name="gemini-1.5-flash",
    generation_config=generation_config,
)

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extracts text from a PDF file."""
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() or ""
        return text
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return ""

@app.post("/parse-resume/")
async def parse_resume(file: UploadFile = File(...)):
    """
    Receives a resume file (PDF), extracts text, and uses Gemini to parse it
    into a structured JSON format.
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a PDF.")

    contents = await file.read()
    resume_text = extract_text_from_pdf(contents)

    if not resume_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from the PDF.")

    # The prompt is crucial. It tells the model exactly what to do.
    prompt = """
    You are an expert resume parser. Analyze the following resume text and extract the key information in a structured JSON format.
    The JSON object should have the following keys:
    - "name": string
    - "contact_information": object with "email", "phone", and "linkedin" (if available).
    - "summary": string
    - "experience": an array of objects, where each object has "job_title", "company", "dates", and "responsibilities" (an array of strings).
    - "education": an array of objects, where each object has "degree", "institution", and "year".
    - "skills": an array of strings.

    Do not include any introductory text or explanations outside of the JSON object itself. Only output the raw JSON.

    Resume Text:
    ---
    {resume_text}
    ---
    """

    try:
        response = model.generate_content(prompt.format(resume_text=resume_text))
        
        # Clean the response to get only the JSON part
        cleaned_response = response.text.strip().replace("```json", "").replace("```", "").strip()
        
        # Parse the cleaned string into a JSON object
        parsed_json = json.loads(cleaned_response)
        
        return parsed_json

    except Exception as e:
        print(f"An error occurred: {e}")
        raise HTTPException(status_code=500, detail="Failed to parse resume with AI model.")

@app.get("/")
def read_root():
    return {"message": "Resume Parser API is running."}