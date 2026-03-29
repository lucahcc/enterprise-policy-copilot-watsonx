import json
from urllib import request


BASE_URL = "http://127.0.0.1:8000"


def post_json(path: str, payload: dict[str, object]) -> dict[str, object]:
    http_request = request.Request(
        url=f"{BASE_URL}{path}",
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers={"Content-Type": "application/json"},
    )
    with request.urlopen(http_request) as response:
        return json.loads(response.read().decode("utf-8"))


if __name__ == "__main__":
    chat_response = post_json(
        "/api/chat",
        {"question": "What is the domestic travel reimbursement limit?"},
    )
    feedback_response = post_json(
        "/api/feedback",
        {
            "chat_turn_id": chat_response["chat_turn_id"],
            "thumbs_up": True,
            "comment": "Grounded mock answer looks correct.",
        },
    )
    print(json.dumps({"chat": chat_response, "feedback": feedback_response}, indent=2))