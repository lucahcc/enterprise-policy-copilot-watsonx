import argparse
import json
import mimetypes
import uuid
from pathlib import Path
from urllib import error, request


ROOT_DIR = Path(__file__).resolve().parents[1]
DEFAULT_SAMPLE_DIR = ROOT_DIR / "sample_data"
SUPPORTED_SUFFIXES = {".md", ".txt"}


def build_multipart_body(file_path: Path) -> tuple[bytes, str]:
    boundary = f"----EnterprisePolicyBoundary{uuid.uuid4().hex}"
    mime_type = mimetypes.guess_type(file_path.name)[0] or "text/plain"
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


def upload_file(base_url: str, file_path: Path) -> dict[str, object]:
    body, boundary = build_multipart_body(file_path)
    http_request = request.Request(
        url=f"{base_url.rstrip('/')}/api/upload",
        data=body,
        method="POST",
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    )
    with request.urlopen(http_request, timeout=60) as response:
        return json.loads(response.read().decode("utf-8"))


def discover_sample_files(sample_dir: Path) -> list[Path]:
    return sorted(path for path in sample_dir.iterdir() if path.is_file() and path.suffix.lower() in SUPPORTED_SUFFIXES)


def main() -> int:
    parser = argparse.ArgumentParser(description="Seed sample policy documents into the backend upload endpoint.")
    parser.add_argument("--base-url", default="http://127.0.0.1:8000", help="Backend base URL, default: http://127.0.0.1:8000")
    parser.add_argument("--sample-dir", default=str(DEFAULT_SAMPLE_DIR), help="Directory that contains sample documents")
    args = parser.parse_args()

    sample_dir = Path(args.sample_dir).resolve()
    if not sample_dir.exists():
        print(f"Sample directory not found: {sample_dir}")
        return 1

    sample_files = discover_sample_files(sample_dir)
    if not sample_files:
        print(f"No sample files found in {sample_dir}")
        return 1

    uploaded: list[dict[str, object]] = []
    for file_path in sample_files:
        try:
            result = upload_file(args.base_url, file_path)
            uploaded.append(result)
            print(f"Uploaded {file_path.name}")
        except error.URLError as exc:
            print(f"Failed to upload {file_path.name}: {exc}")
            return 1

    print(json.dumps({"uploaded_count": len(uploaded), "results": uploaded}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())