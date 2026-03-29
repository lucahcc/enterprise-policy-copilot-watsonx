import json
import mimetypes
import uuid
from pathlib import Path
from urllib import request


BASE_URL = "http://127.0.0.1:8000"
SAMPLE_FILE = Path("d:/enterprise-policy-copilot-watsonx/sample_data/travel_policy.md")


def build_multipart_body(file_path: Path) -> tuple[bytes, str]:
    boundary = f"----CopilotBoundary{uuid.uuid4().hex}"
    mime_type = mimetypes.guess_type(file_path.name)[0] or "text/markdown"
    file_bytes = file_path.read_bytes()

    body = b"".join(
        [
            f"--{boundary}\r\n".encode("utf-8"),
            (
                f'Content-Disposition: form-data; name="file"; filename="{file_path.name}"\r\n'
                f"Content-Type: {mime_type}\r\n\r\n"
            ).encode("utf-8"),
            file_bytes,
            b"\r\n",
            f"--{boundary}--\r\n".encode("utf-8"),
        ]
    )
    return body, boundary


def upload_document() -> dict[str, object]:
    body, boundary = build_multipart_body(SAMPLE_FILE)
    req = request.Request(
        url=f"{BASE_URL}/api/upload",
        data=body,
        method="POST",
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    )
    with request.urlopen(req) as response:
        return json.loads(response.read().decode("utf-8"))


def list_documents() -> list[dict[str, object]]:
    with request.urlopen(f"{BASE_URL}/api/documents") as response:
        return json.loads(response.read().decode("utf-8"))


if __name__ == "__main__":
    uploaded = upload_document()
    documents = list_documents()
    print(json.dumps({"uploaded": uploaded, "documents": documents}, indent=2))