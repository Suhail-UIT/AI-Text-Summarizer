from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
from youtube_transcript_api import YouTubeTranscriptApi
import fitz
from dotenv import load_dotenv
import os

# Load Environment Variables
load_dotenv()

# Configure Gemini API
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# Print available models
print("\nAvailable Models:\n")

try:
    for m in genai.list_models():
        print(m.name)
except Exception as e:
    print("Model Error:", e)

# Use Stable Working Model
model = genai.GenerativeModel("gemini-1.5-flash")

# Flask App
app = Flask(__name__)
CORS(app)

# Summary Function
def get_summary(prompt):
    try:
        response = model.generate_content(prompt)
        return response.text

    except Exception as e:
        return f"Error: {str(e)}"

# TEXT SUMMARIZER
@app.route('/summarize/text', methods=['POST'])
def summarize_text():

    data = request.get_json()

    text = data.get('text', '')

    if not text:
        return jsonify({'error': 'No text provided'}), 400

    prompt = f"Summarize this text:\n{text}"

    summary = get_summary(prompt)

    return jsonify({'summary': summary})

# PDF SUMMARIZER
@app.route('/summarize/pdf', methods=['POST'])
def summarize_pdf():

    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400

    file = request.files['file']

    try:
        doc = fitz.open(stream=file.read(), filetype="pdf")

        text = ""

        for page in doc:
            text += page.get_text()

        prompt = f"Summarize this PDF:\n{text}"

        summary = get_summary(prompt)

        return jsonify({'summary': summary})

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# YOUTUBE SUMMARIZER
@app.route('/summarize/youtube', methods=['POST'])
def summarize_youtube():

    data = request.get_json()

    url = data.get('url', '')

    try:
        if "v=" in url:
            video_id = url.split("v=")[-1].split("&")[0]

        elif "youtu.be/" in url:
            video_id = url.split("youtu.be/")[-1]

        else:
            return jsonify({'error': 'Invalid URL'}), 400

        transcript = YouTubeTranscriptApi.get_transcript(video_id)

        text = " ".join([t['text'] for t in transcript])

        prompt = f"Summarize this YouTube transcript:\n{text}"

        summary = get_summary(prompt)

        return jsonify({'summary': summary})

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Home Route
@app.route('/')
def home():
    return "Backend Running Successfully"

# Run Server
if __name__ == "__main__":
    app.run(debug=True, port=5001)