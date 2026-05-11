import google.generativeai as genai

genai.configure(api_key="YOUR_GEMINI_API_KEY")

models = genai.list_models()

for m in models:
    print(m.name)