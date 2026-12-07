from openai import OpenAI
from dotenv import load_dotenv
import os
import sys
import json

load_dotenv()

# Receive data from JavaScript
data = json.load(sys.stdin.buffer)

title = data["title"]
full_text = data["full_text"]

client = OpenAI(api_key=os.environ["OPEN_AI_KEY"])

MODEL = "gpt-4.1-mini"
single_call_limit = 30000

words = full_text.split()

if len(words) <= single_call_limit:
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": "You write summaries of papers using only the text provided. "
                           "The summary must be no more than 5 bullet points "
                           "that combine for no more than 180 words.",
            },
            {
                "role": "user",
                "content": f"Title: {title}\n\n{full_text}\n\n"
                           "Write a summary of this paper in 5 bullet points "
                           "or less with a total of 180 words or fewer.",
            },
        ],
    )

    final_summary = response.choices[0].message.content

else:
    summary_size = 4000

    summary_chunks = [
        " ".join(words[i:i + summary_size])
        for i in range(0, len(words), summary_size)
    ]

    partial_summaries = []

    for piece in summary_chunks:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {
                    "role": "system",
                    "content": "Summarize this section of a paper in about 150 words, "
                               "keeping key findings, figures and conclusions.",
                },
                {
                    "role": "user",
                    "content": piece
                },
            ],
        )

        partial_summaries.append(
            response.choices[0].message.content
        )

    combined = "\n\n".join(partial_summaries)

    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": "You write summaries of papers using only the text provided. "
                           "The summary must be no more than 5 bullet points "
                           "that total no more than 180 words.",
            },
            {
                "role": "user",
                "content": f"Title: {title}\n\nSection summaries:\n{combined}\n\n"
                           "Write one summary of the whole paper in 5 bullet points "
                           "or fewer, totalling no more than 180 words.",
            },
        ],
    )

    final_summary = response.choices[0].message.content

# Return summary to JavaScript
print(json.dumps({
    "summary": final_summary
}))