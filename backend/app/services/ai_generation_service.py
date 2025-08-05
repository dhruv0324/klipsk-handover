from together import Together
import os
from dotenv import load_dotenv
import json
from typing import List
from ..schemas.AIGenerationSchema import GeneratedQuestion

load_dotenv()
TOGETHER_API = os.getenv("TOGETHER_API_KEY")
client = Together(api_key=TOGETHER_API)

def generate_questions_with_llama(subject: str, difficulty: str, num_questions: int, question_type: str = "MCQ", additional_info: str = None, subject_id=None) -> List[GeneratedQuestion]:
    prompt = (
        f"Generate {num_questions} unique {question_type} questions for the subject '{subject}', "
        f"with difficulty '{difficulty}'. "
        "For each question, provide:\n"
        "1. The question text\n"
        "2. Four answer options as a JSON array\n"
        "3. The correct answer (must match one of the options)\n"
        "4. A brief explanation\n"
    )
    if additional_info:
        prompt += f"\nAdditional info for context: {additional_info}\n"
    prompt += (
        "Respond ONLY in the following JSON format:\n"
        "[\n"
        "  {\n"
        "    \"question\": \"...\",\n"
        "    \"choices\": [\"...\", \"...\", \"...\", \"...\"],\n"
        "    \"correct_answer\": \"...\",\n"
        "    \"explanation\": \"...\"\n"
        "  },\n"
        "  ...\n"
        "]"
    )
    response = client.chat.completions.create(
        model="meta-llama/Llama-3.3-70B-Instruct-Turbo-Free",
        messages=[
            {"role": "user", "content": prompt}
        ]
    )
    content = response.choices[0].message.content
    try:
        questions_json = json.loads(content)
        questions = []
        for q in questions_json:
            questions.append(GeneratedQuestion(
                subject_id=subject_id,
                question=q["question"],
                question_type="MCQ",
                choices=q["choices"],
                correct_answer=q["correct_answer"],
                explanation=q.get("explanation", ""),
                difficulty=difficulty
            ))
        return questions
    except Exception as e:
        raise Exception(f"Failed to parse model response: {e}\nRaw response: {content}")