from dataclasses import dataclass
from pathlib import Path
from uuid import uuid4

import docx
import pymupdf
from fastapi import UploadFile

from app.core.exceptions import (
    BadRequestError,
    DocumentParseError,
    PayloadTooLargeError,
    UnsupportedDocumentError,
)

PDF_CONTENT_TYPES = {"application/pdf", "application/x-pdf"}
DOCX_CONTENT_TYPES = {
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-word",
}
GENERIC_BINARY_TYPES = {"application/octet-stream", ""}


@dataclass(frozen=True)
class ParsedDocument:
    file_name: str
    file_type: str
    content_type: str
    file_size_bytes: int
    extracted_text: str
    page_count: int | None = None


def _detect_file_type(file_name: str, content_type: str) -> str:
    ext = Path(file_name).suffix.lower()
    norm_ct = content_type.split(";")[0].strip().lower()

    if ext == ".pdf":
        if norm_ct not in PDF_CONTENT_TYPES | GENERIC_BINARY_TYPES:
            raise UnsupportedDocumentError(
                f"Content type '{norm_ct}' does not match PDF extension."
            )
        return "pdf"

    if ext == ".docx":
        if norm_ct not in DOCX_CONTENT_TYPES | GENERIC_BINARY_TYPES:
            raise UnsupportedDocumentError(
                f"Content type '{norm_ct}' does not match DOCX extension."
            )
        return "docx"

    raise UnsupportedDocumentError(
        f"Unsupported file extension '{ext or 'none'}'. Upload a PDF or DOCX file."
    )


def _extract_pdf_text(file_path: Path) -> tuple[str, int]:
    try:
        with pymupdf.open(file_path) as document:
            if document.is_encrypted:
                raise DocumentParseError("Encrypted PDF files are not supported.")
            page_count = document.page_count
            pages = [page.get_text("text").strip() for page in document]
    except DocumentParseError:
        raise
    except Exception as exc:
        raise DocumentParseError(
            "Unable to parse PDF file. The document may be corrupted or invalid.",
            details={"reason": str(exc)},
        ) from exc

    text = "\n\n".join(part for part in pages if part).strip()
    if not text:
        raise DocumentParseError(
            "No extractable text was found in the PDF. Ensure it is not blank or image-only."
        )
    return text, page_count


def _extract_docx_text(file_path: Path) -> str:
    try:
        document = docx.Document(str(file_path))
    except Exception as exc:
        raise DocumentParseError(
            "Unable to parse DOCX file. The document may be corrupted or invalid.",
            details={"reason": str(exc)},
        ) from exc

    parts: list[str] = []
    for paragraph in document.paragraphs:
        if paragraph.text.strip():
            parts.append(paragraph.text.strip())

    for table in document.tables:
        for row in table.rows:
            row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
            if row_text:
                parts.append(row_text)

    text = "\n".join(parts).strip()
    if not text:
        raise DocumentParseError(
            "No extractable text was found in the DOCX document."
        )
    return text


async def parse_uploaded_document(
    upload: UploadFile,
    *,
    temp_dir: str,
    max_size_bytes: int,
) -> ParsedDocument:
    """Validate, temporarily store, extract text, and immediately clean up an upload."""
    file_name = Path(upload.filename or "").name.strip()
    if not file_name:
        raise BadRequestError("Uploaded file must include a valid filename.")

    content_type = (upload.content_type or "application/octet-stream").strip()
    file_type = _detect_file_type(file_name, content_type)

    # Bound memory consumption on limited RAM (read at most limit + 1 byte)
    raw_bytes = await upload.read(max_size_bytes + 1)
    size = len(raw_bytes)
    if size == 0:
        raise DocumentParseError("Uploaded file is empty.")
    if size > max_size_bytes:
        limit_mb = max_size_bytes / (1024 * 1024)
        raise PayloadTooLargeError(
            f"Uploaded file exceeds the {limit_mb:.0f} MB limit."
        )

    temp_root = Path(temp_dir)
    temp_root.mkdir(parents=True, exist_ok=True)
    temp_path = temp_root / f"{uuid4().hex}.{file_type}"

    try:
        temp_path.write_bytes(raw_bytes)
        if file_type == "pdf":
            text, page_count = _extract_pdf_text(temp_path)
        else:
            text = _extract_docx_text(temp_path)
            page_count = None
    finally:
        temp_path.unlink(missing_ok=True)

    return ParsedDocument(
        file_name=file_name,
        file_type=file_type,
        content_type=content_type,
        file_size_bytes=size,
        extracted_text=text,
        page_count=page_count,
    )
