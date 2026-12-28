(() => {
const $ = id => document.getElementById(id);

const titleInput = $(“documentTitle”);
const textInput = $(“textInput”);
const previewTitle = $(“previewTitle”);
const previewText = $(“previewText”);
const wordCount = $(“wordCount”);
const charCount = $(“charCount”);
const statusMessage = $(“statusMessage”);

function updatePreview() {
const title = titleInput.value.trim() || “Untitled document”;
const text = textInput.value;

previewTitle.textContent = title;
previewText.textContent = text ||
  "Your text will appear here as you type.";
const words = text.trim()
  ? text.trim().split(/\\s+/u).length
  : 0;
wordCount.textContent =
  words + (words === 1 ? " word" : " words");
charCount.textContent =
  text.length + (text.length === 1 ? " character" : " characters");

}

function safeFilename(value) {
const cleaned = value.toLowerCase().trim()
.replace(/[^a-z0-9]+/g, “-”)
.replace(/^-+|-+$/g, “”);

return (cleaned || "textforge-document") + ".pdf";

}

function downloadPDF() {
if (!window.jspdf || !window.jspdf.jsPDF) {
statusMessage.textContent =
“PDF library could not load. Check your internet connection.”;
return;
}

const content = textInput.value;
if (!content.trim()) {
  statusMessage.textContent =
    "Please enter some text before downloading.";
  textInput.focus();
  return;
}
const { jsPDF } = window.jspdf;
const doc = new jsPDF({
  orientation: "portrait",
  unit: "mm",
  format: $("pageSize").value,
  compress: true
});
const font = $("fontFamily").value;
const fontSize = Number($("fontSize").value);
const margin = Number($("marginSize").value);
const pageWidth = doc.internal.pageSize.getWidth();
const pageHeight = doc.internal.pageSize.getHeight();
const usableWidth = pageWidth - margin * 2;
const lineHeight = fontSize * 0.48;
const title = titleInput.value.trim();
doc.setProperties({
  title: title || "TextForge document",
  creator: "TextForge"
});
let y = margin;
if (title) {
  doc.setFont(font, "bold");
  doc.setFontSize(Math.min(fontSize + 4, 22));
  const titleLines = doc.splitTextToSize(
    title,
    usableWidth
  );
  titleLines.forEach(line => {
    if (y + lineHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(line, margin, y + fontSize * 0.45);
    y += lineHeight;
  });
  y += 8;
}
doc.setFont(font, "normal");
doc.setFontSize(fontSize);
const paragraphs = content
  .replace(/\\r\\n?/g, "\\n")
  .split("\\n");
paragraphs.forEach((paragraph, index) => {
  const lines = paragraph.length
    ? doc.splitTextToSize(paragraph, usableWidth)
    : [""];
  lines.forEach(line => {
    if (y + lineHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    if (line) {
      doc.text(line, margin, y + fontSize * 0.35);
    }
    y += lineHeight;
  });
  if (index < paragraphs.length - 1) {
    y += lineHeight * 0.45;
  }
});
doc.save(safeFilename(title));
statusMessage.textContent = "Your PDF is ready.";

}

textInput.addEventListener(“input”, updatePreview);
titleInput.addEventListener(“input”, updatePreview);

$(“downloadButton”).addEventListener(“click”, downloadPDF);

$(“clearButton”).addEventListener(“click”, () => {
textInput.value = “”;
titleInput.value = “”;

updatePreview();
statusMessage.textContent = "Editor cleared.";
textInput.focus();

});

updatePreview();
})();