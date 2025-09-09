# AI Resume Parser 📄

A web application that parses PDF resumes and extracts key information like contact details, work experience, education, and skills into a structured format using the Google Gemini API.

## ✨ Features

-   **PDF Upload:** Simple interface to upload a resume file.
-   **AI-Powered Extraction:** Leverages Gemini 1.5 Flash to intelligently parse unstructured resume text.
-   **Structured Output:** Displays the extracted information in clean, easy-to-read cards.
-   **Modern UI:** A responsive and visually appealing user interface.

## 🛠️ Tech Stack

-   **Backend:** FastAPI (Python)
-   **AI Model:** Google Gemini 1.5 Flash
-   **Frontend:** HTML, CSS, JavaScript

## 🚀 How to Run Locally

1.  **Clone/Download:** Get the project files onto your local machine.
2.  **Setup Environment:**
    -   Create a `.env` file in the project root and add your `GOOGLE_API_KEY=YOUR_KEY_HERE`.
    -   Create a Python virtual environment: `python -m venv venv`
    -   Activate it: `.\venv\Scripts\activate` (Windows) or `source venv/bin/activate` (macOS/Linux).
3.  **Install Dependencies:** From the root folder, run:
    ```bash
    pip install -r requirements.txt
    ```
4.  **Start the Server:** From the root folder, run:
    ```bash
    uvicorn backend.main:app --reload
    ```
5.  **View the App:** Open your browser and navigate to `http://127.0.0.1:8000`.