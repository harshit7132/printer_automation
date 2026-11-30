# iLovePDF --- Complete Feature Inventory & Technical Implementation Blueprint

**Research date:** 30 November 2026\
**Reference product:** https://www.ilovepdf.com/\
**Purpose:** A developer-oriented feature inventory and implementation
guide for building a PDF platform with comparable functionality.

> **Scope and accuracy note**
>
> The live iLovePDF homepage currently exposes 33 PDF tools (numbered
> 1--33 below) and a separate Workflow Builder. The Premium tools page
> also lists additional named capabilities/variants such as **Copy
> PDF**, **PDF extract**, **PDF to Word (OCR)**, **PDF to Excel (OCR)**
> and **Redact PDF (Smart)**. These are included separately so they are
> not silently omitted.
>
> This document describes publicly visible product functionality and
> proposes plausible implementation techniques. The implementation
> section is an engineering blueprint, **not a claim about iLovePDF's
> proprietary internal code or infrastructure**. Product availability,
> limits, and UI may vary by account, platform, region and date.

## Contents

1.  Inventory summary
2.  Complete official homepage tool inventory
3.  Additional Premium-listed features and variants
4.  Detailed implementation logic for every feature
5.  Shared upload, processing and download pipeline
6.  Recommended architecture and technology stack
7.  API design
8.  Data model
9.  Security, privacy and reliability
10. Testing strategy
11. Development roadmap
12. Official references

------------------------------------------------------------------------

# 1. Inventory summary

  Group                                            Homepage tools
  ------------------------------ --------------------------------
  Organize PDF                                                  6
  Optimize PDF                                                  3
  Convert to PDF                                                5
  Convert from PDF                                              5
  Edit PDF                                                      5
  PDF Security                                                  5
  PDF Intelligence                                              3
  **Total homepage PDF tools**                             **33**
  Workflow Builder                 1 separate workflow capability

The category counts above follow the homepage's displayed categories.
"Convert PDF" is split into "Convert to PDF" and "Convert from PDF" for
clarity.

## 1.1 Full homepage checklist

### Organize PDF

-   [ ] Merge PDF
-   [ ] Split PDF
-   [ ] Remove pages
-   [ ] Extract pages
-   [ ] Organize PDF
-   [ ] Scan to PDF

### Optimize PDF

-   [ ] Compress PDF
-   [ ] Repair PDF
-   [ ] OCR PDF

### Convert to PDF

-   [ ] JPG to PDF
-   [ ] Word to PDF
-   [ ] PowerPoint to PDF
-   [ ] Excel to PDF
-   [ ] HTML to PDF

### Convert from PDF

-   [ ] PDF to JPG
-   [ ] PDF to Word
-   [ ] PDF to PowerPoint
-   [ ] PDF to Excel
-   [ ] PDF to PDF/A

### Edit PDF

-   [ ] Rotate PDF
-   [ ] Add page numbers
-   [ ] Add watermark
-   [ ] Crop PDF
-   [ ] Edit PDF
-   [ ] PDF Forms

### PDF Security

-   [ ] Unlock PDF
-   [ ] Protect PDF
-   [ ] Sign PDF
-   [ ] Redact PDF
-   [ ] Compare PDF

### PDF Intelligence

-   [ ] AI Summarizer
-   [ ] Translate PDF
-   [ ] PDF to Markdown

### Separate workflow capability

-   [ ] Create a workflow

------------------------------------------------------------------------

# 2. Complete official homepage tool inventory

The following descriptions reflect the visible tool names and advertised
user outcomes. The implementation details are proposed engineering
methods.

## 2.1 Organize PDF

  ------------------------------------------------------------------------
                            \# Tool                  User-facing purpose
  ---------------------------- --------------------- ---------------------
                             1 Merge PDF             Combine multiple PDF
                                                     documents in a chosen
                                                     order.

                             2 Split PDF             Separate a PDF by
                                                     page ranges or
                                                     extract pages into
                                                     separate files.

                             3 Remove pages          Delete selected pages
                                                     from one or more
                                                     PDFs.

                             4 Extract pages         Save selected pages
                                                     as a new PDF or a ZIP
                                                     of outputs.

                             5 Organize PDF          Reorder, delete, and
                                                     add pages within a
                                                     document.

                             6 Scan to PDF           Capture paper
                                                     documents using a
                                                     mobile device and
                                                     turn them into PDF
                                                     pages.
  ------------------------------------------------------------------------

## 2.2 Optimize PDF

  ------------------------------------------------------------------------
                            \# Tool                  User-facing purpose
  ---------------------------- --------------------- ---------------------
                             7 Compress PDF          Reduce PDF file size
                                                     while balancing
                                                     visual quality.

                             8 Repair PDF            Attempt to recover a
                                                     damaged or malformed
                                                     PDF.

                             9 OCR PDF               Make scanned PDF
                                                     content searchable
                                                     and selectable.
  ------------------------------------------------------------------------

## 2.3 Convert to PDF

  ------------------------------------------------------------------------
                            \# Tool                  User-facing purpose
  ---------------------------- --------------------- ---------------------
                            10 JPG to PDF            Convert JPG images to
                                                     PDF, with orientation
                                                     and margin options.

                            11 Word to PDF           Convert DOC/DOCX
                                                     files into PDF.

                            12 PowerPoint to PDF     Convert PPT/PPTX
                                                     presentations into
                                                     PDF pages.

                            13 Excel to PDF          Convert spreadsheets
                                                     into PDF pages.

                            14 HTML to PDF           Render a webpage or
                                                     HTML content into
                                                     PDF.
  ------------------------------------------------------------------------

## 2.4 Convert from PDF

  ------------------------------------------------------------------------
                            \# Tool                  User-facing purpose
  ---------------------------- --------------------- ---------------------
                            15 PDF to JPG            Render PDF pages as
                                                     JPG images; the
                                                     homepage also
                                                     describes extracting
                                                     images contained in a
                                                     PDF.

                            16 PDF to Word           Convert PDF content
                                                     into editable
                                                     DOC/DOCX.

                            17 PDF to PowerPoint     Convert PDF pages
                                                     into editable
                                                     PPT/PPTX slides.

                            18 PDF to Excel          Extract tabular
                                                     content from PDF into
                                                     Excel spreadsheets.

                            19 PDF to PDF/A          Convert a PDF into an
                                                     archival PDF/A
                                                     format.
  ------------------------------------------------------------------------

## 2.5 Edit PDF

  ------------------------------------------------------------------------
                            \# Tool                  User-facing purpose
  ---------------------------- --------------------- ---------------------
                            20 Rotate PDF            Rotate one or
                                                     multiple PDF
                                                     pages/documents.

                            21 Add page numbers      Add formatted page
                                                     numbers at chosen
                                                     positions and page
                                                     ranges.

                            22 Add watermark         Overlay text or an
                                                     image as a watermark.

                            23 Crop PDF              Crop page margins or
                                                     selected areas, for
                                                     one page or the whole
                                                     document.

                            24 Edit PDF              Add text, images,
                                                     shapes and
                                                     annotations; the
                                                     advanced editor may
                                                     also support editing
                                                     existing text and
                                                     other PDF objects.

                            25 PDF Forms             Detect form fields,
                                                     create fillable
                                                     forms, and fill PDF
                                                     forms.
  ------------------------------------------------------------------------

## 2.6 PDF Security

  ---------------------------------------------------------------------------
                            \# Tool                  User-facing purpose
  ---------------------------- --------------------- ------------------------
                            26 Unlock PDF            Remove supported PDF
                                                     password restrictions
                                                     when the user supplies
                                                     valid
                                                     authorization/password
                                                     credentials.

                            27 Protect PDF           Encrypt a PDF with a
                                                     password to restrict
                                                     unauthorized opening.

                            28 Sign PDF              Apply a signature and,
                                                     where supported, request
                                                     signatures from other
                                                     people.

                            29 Redact PDF            Permanently remove
                                                     selected sensitive text
                                                     or graphics.

                            30 Compare PDF           Compare two document
                                                     versions and highlight
                                                     differences.
  ---------------------------------------------------------------------------

## 2.7 PDF Intelligence

  ------------------------------------------------------------------------
                            \# Tool                  User-facing purpose
  ---------------------------- --------------------- ---------------------
                            31 AI Summarizer         Generate concise
                                                     summaries and key
                                                     points from document
                                                     content.

                            32 Translate PDF         Translate document
                                                     content while
                                                     attempting to
                                                     preserve layout and
                                                     formatting.

                            33 PDF to Markdown       Convert PDF content
                                                     into Markdown,
                                                     preserving structures
                                                     such as headings,
                                                     tables, lists and
                                                     links where possible.
  ------------------------------------------------------------------------

## 2.8 Workflow Builder

A separate capability lets users compose multiple PDF tools into a
custom workflow, automate the sequence and reuse it.

------------------------------------------------------------------------

# 3. Additional Premium-listed features and variants

These are included because they appear in the official Premium tools
inventory, even though they are not separate numbered tiles in the live
homepage inventory above.

  -----------------------------------------------------------------------
  Additional name /       Relationship to main    Implementation
  variant                 inventory               
  ----------------------- ----------------------- -----------------------
  Copy PDF                Additional document     Clone selected pages or
                          operation               the complete document
                                                  into a new output,
                                                  preserving page
                                                  resources and metadata
                                                  as required.

  PDF extract             Additional extraction   Extract structured
                          capability; distinguish content such as text,
                          from page extraction    images, tables or other
                                                  document elements,
                                                  depending on the
                                                  product's exact mode.
                                                  Provide selectable
                                                  extraction targets and
                                                  output formats.

  PDF to Word (OCR)       OCR-specific conversion OCR scanned page
                          variant                 images, reconstruct
                                                  text/layout, then
                                                  create DOCX.

  PDF to Excel (OCR)      OCR-specific conversion OCR scanned tables,
                          variant                 infer rows/columns and
                                                  cells, then create
                                                  XLSX.

  Redact PDF (Smart)      AI-assisted variant of  Detect likely sensitive
                          Redact PDF              entities/regions using
                                                  OCR, NLP or vision
                                                  models; show proposed
                                                  redactions for user
                                                  review; apply
                                                  irreversible redaction
                                                  only after
                                                  confirmation.

  OCR conversion mode     Processing mode used by Route image-only or
                          conversion tools        mixed PDFs through OCR
                                                  before document
                                                  reconstruction.
  -----------------------------------------------------------------------

**Important:** "PDF extract" can mean different things in PDF software.
Build a clearly named extraction menu (text, images, tables,
attachments, pages) rather than assuming a single ambiguous operation.
Confirm the precise expected product behaviour before claiming feature
parity.

------------------------------------------------------------------------

# 4. Detailed implementation logic for every feature

## 4.1 Shared concepts used by many tools

A PDF is an object-based document, not merely a stack of images. It may
contain: - Page dictionaries and content streams. - Fonts and embedded
font subsets. - Raster images and vector graphics. - Links, annotations
and bookmarks. - Form fields (AcroForms or XFA in some documents). -
Metadata, attachments and document outlines. - Encryption, signatures
and incremental revisions.

For structural operations, use a PDF-aware library. For image-based
processing, render pages at a controlled DPI. For Office conversions,
use a real document rendering engine. For OCR/AI, preserve page
coordinates and reading order.

## 4.2 Organize PDF implementations

### 1. Merge PDF

**User flow** 1. Upload two or more PDFs. 2. Show file names, page
counts and thumbnails. 3. Allow file reordering and removal. 4. Ask for
a password for encrypted files when needed. 5. Merge and offer the
result for download.

**Processing logic** 1. Validate file signatures and PDF parsing. 2.
Open each source document. 3. Create a new output PDF. 4. Append pages
in the user-selected file order. 5. Copy/import page resources
correctly. 6. Reconcile outlines, metadata, annotations and form fields
where supported. 7. Save, reopen and validate the result.

**Libraries:** `pypdf`, `qpdf`, `pikepdf`, `PyMuPDF`.

**Edge cases:** encrypted PDFs, malformed PDFs, duplicate form field
names, digital signatures (merging invalidates existing signature
validity), page rotations, huge files and mixed page sizes.

### 2. Split PDF

**User flow** 1. Upload one PDF. 2. Show page count and page thumbnails.
3. Choose page ranges, fixed-size splits, or extract each page. 4.
Preview expected output groups. 5. Split and download individual files
or a ZIP.

**Processing logic** 1. Parse page count. 2. Validate range syntax and
bounds. 3. Create one output document per range/group. 4. Copy selected
pages in order. 5. Save outputs with safe names. 6. Package multiple
outputs in ZIP. 7. Validate each output.

**Libraries:** `pypdf`, `PyMuPDF`, `qpdf`.

**Edge cases:** overlapping ranges, missing pages, reverse ranges, blank
pages, encrypted input and ZIP filename collisions.

### 3. Remove pages

**User flow** 1. Render page thumbnails. 2. Let the user select pages to
delete. 3. Show selected/deleted state clearly. 4. Confirm that at least
one page remains. 5. Generate the new PDF.

**Processing logic** 1. Store selected page indexes (internally
zero-based). 2. Build a keep-index list from all non-selected pages. 3.
Create a new PDF containing only kept pages. 4. Rebuild page
references/resources. 5. Validate page count and output readability.

**Libraries:** `pypdf`, `PyMuPDF`.

**Edge cases:** deleting every page, duplicate selections, very large
page counts and signed documents.

### 4. Extract pages

**User flow** 1. Display page thumbnails. 2. User selects pages or page
ranges. 3. Choose one combined PDF or separate outputs. 4. If separate
outputs are produced, offer ZIP download.

**Processing logic** 1. Validate selected page indexes. 2. Copy selected
pages into one or more new PDF documents. 3. Preserve page order
according to the selected order or original order, based on the UI
choice. 4. Save and package results.

**Libraries:** `pypdf`, `PyMuPDF`, `zipfile`.

**Edge cases:** non-contiguous selection, repeated pages, page labels,
annotations, forms and encryption.

### 5. Organize PDF

**User flow** 1. Render thumbnails for all pages. 2. Support
drag-and-drop reordering. 3. Support rotate, delete, duplicate/add pages
and insertion from another PDF if offered. 4. Preview the final page
sequence. 5. Export.

**Processing logic** 1. Represent the document as an ordered list of
page references. 2. UI actions mutate this list (move, remove,
duplicate, insert, rotate). 3. On export, create a new PDF and append
pages in the final order. 4. Apply rotation changes. 5. Validate the new
document.

**Libraries:** `PyMuPDF`, `pypdf`, `pikepdf`.

**Implementation note:** Keep the editor's page model separate from the
PDF file until export. This enables undo/redo and a responsive UI.

### 6. Scan to PDF

**User flow** 1. Open camera on a mobile device. 2. Capture one or more
document pages. 3. Detect page boundaries. 4. Let the user
crop/rotate/reorder pages. 5. Apply image enhancement. 6. Export as PDF,
optionally run OCR.

**Processing logic** 1. Capture high-resolution image. 2. Detect page
contour using edge detection and contour geometry. 3. Estimate four page
corners. 4. Apply perspective transform (homography) to flatten the
page. 5. Correct orientation. 6. Apply contrast, shadow removal,
thresholding or adaptive binarization. 7. Place each processed image on
a PDF page. 8. Optionally add OCR text layer.

**Libraries:** OpenCV, Pillow, camera APIs, `img2pdf`, `PyMuPDF`,
Tesseract/PaddleOCR.

**Edge cases:** poor lighting, shadows, curved pages, low contrast,
motion blur, receipts, unusual page shapes and camera permission denial.

------------------------------------------------------------------------

## 4.3 Optimize PDF implementations

### 7. Compress PDF

**User flow** 1. Upload PDF. 2. Select compression profile (for example,
stronger compression, balanced, or quality-preserving). 3. Process. 4.
Show original size, output size and percentage saved. 5. Allow
preview/download.

**Processing logic** 1. Inspect PDF objects and embedded images. 2.
Detect image dimensions, color spaces and compression. 3. Downsample
oversized images to target resolution. 4. Re-encode images using an
appropriate codec/quality. 5. Compress content streams. 6. Remove unused
objects and duplicate resources where safe. 7. Optionally optimize fonts
and metadata. 8. Save and compare visual quality.

**Libraries:** Ghostscript, `qpdf`, `pikepdf`, `PyMuPDF`, Pillow.

**Important:** Compression is not guaranteed to shrink every PDF.
Already-optimized PDFs may remain the same size or become larger. Never
promise a fixed reduction percentage.

### 8. Repair PDF

**User flow** 1. Upload damaged PDF. 2. Show whether the file can be
parsed. 3. Attempt recovery. 4. Report recovered pages/content and any
limitations. 5. Download recovered output.

**Processing logic** 1. Identify file signature and structural errors.
2. Attempt tolerant parsing. 3. Rebuild cross-reference table/stream and
trailer where possible. 4. Scan for recoverable indirect objects. 5.
Recover page tree and content streams. 6. Reconstruct a new document
from recoverable pages. 7. Validate every recovered page.

**Libraries:** qpdf, MuPDF, pikepdf, Ghostscript.

**Limitations:** If bytes are missing or content streams are destroyed,
full recovery may be impossible. Do not silently claim that all content
was recovered.

### 9. OCR PDF

**User flow** 1. Upload scanned/image-based PDF. 2. Select language(s),
page range and output mode. 3. Process OCR. 4. Download searchable PDF.

**Processing logic** 1. Render each page to an image at suitable DPI
(often 300 DPI as a starting point). 2. Preprocess: deskew, denoise,
improve contrast and detect orientation. 3. Run OCR with the selected
language model. 4. Obtain text, confidence and bounding boxes. 5. Create
an invisible/selectable text layer aligned to the original image, or
reconstruct a text-based PDF if requested. 6. Save searchable PDF. 7.
Validate text search/copy and visual alignment.

**Libraries:** Tesseract, PaddleOCR, OCRmyPDF, OpenCV, PyMuPDF.

**Edge cases:** multi-column text, tables, handwriting, low-quality
scans, mixed languages, rotated pages and complex layouts.

------------------------------------------------------------------------

## 4.4 Convert to PDF implementations

### 10. JPG to PDF

**User flow** 1. Upload one or more JPG/JPEG images. 2. Reorder images.
3. Select page size, orientation, margins and fit mode. 4. Convert.

**Processing logic** 1. Validate image type and decode image. 2. Read
EXIF orientation and rotate pixels correctly. 3. Calculate PDF page
size. 4. Scale image according to fit/fill/actual-size choice. 5. Place
image on page with selected margins. 6. Create one PDF page per image.
7. Save and validate.

**Libraries:** Pillow, `img2pdf`, ReportLab, PyMuPDF.

**Edge cases:** huge images, EXIF rotation, CMYK images, transparency,
mixed aspect ratios and unsupported/corrupt images.

### 11. Word to PDF

**User flow** 1. Upload DOC/DOCX. 2. Optionally select page range or
output preferences. 3. Convert. 4. Preview/download PDF.

**Processing logic** 1. Validate document. 2. Convert through a real
office rendering engine. 3. Resolve fonts and linked resources. 4.
Render paragraphs, tables, images, headers, footers, page breaks and
fields. 5. Export to PDF. 6. Validate page count and output.

**Recommended engine:** LibreOffice headless. Alternatives include
Microsoft Office automation in a properly licensed Windows environment
or commercial document conversion SDKs.

**Do not rely on `python-docx` alone** for high-fidelity DOCX-to-PDF
rendering; it reads/writes DOCX but is not a full layout renderer.

### 12. PowerPoint to PDF

**User flow** 1. Upload PPT/PPTX. 2. Select slide range if required. 3.
Convert. 4. Download PDF.

**Processing logic** 1. Open presentation in a slide rendering engine.
2. Resolve theme, fonts, charts, images, transitions/animations as
static slide content. 3. Render each slide to a PDF page. 4. Preserve
slide order and dimensions. 5. Export and validate.

**Recommended engine:** LibreOffice Impress headless or a commercial
presentation SDK.

**Edge cases:** missing fonts, embedded media, SmartArt, charts,
unsupported animations and custom slide sizes.

### 13. Excel to PDF

**User flow** 1. Upload XLS/XLSX. 2. Select sheets, print area,
orientation, paper size, scaling and gridline options. 3. Convert. 4.
Download PDF.

**Processing logic** 1. Open workbook with a spreadsheet rendering
engine. 2. Resolve formulas and cached values. 3. Apply print areas,
page breaks, scaling and sheet visibility. 4. Render each selected sheet
into PDF pages. 5. Export and validate.

**Recommended engine:** LibreOffice Calc headless or commercial
spreadsheet SDK.

**Edge cases:** wide tables, formulas without cached results, charts,
hidden sheets, print areas, merged cells and page-break settings.

### 14. HTML to PDF

**User flow** 1. Enter URL or provide HTML (and permitted assets). 2.
Select page size, margins, orientation and background graphics. 3.
Render and download.

**Processing logic** 1. Validate URL and enforce SSRF protections. 2.
Load page in an isolated headless browser. 3. Wait for required
content/fonts/images (with bounded timeouts). 4. Apply print CSS and
page settings. 5. Generate PDF through browser print-to-PDF. 6. Validate
output.

**Libraries:** Playwright + Chromium.

**Security:** block localhost, private IP ranges, cloud metadata
endpoints, unsafe redirects and local-file access. Limit response size,
execution time and network destinations.

------------------------------------------------------------------------

## 4.5 Convert from PDF implementations

### 15. PDF to JPG

**User flow** 1. Upload PDF. 2. Select page range, image quality and
resolution. 3. Choose all pages or extract embedded images (if offered).
4. Download images or ZIP.

**Processing logic --- page rendering** 1. Open PDF. 2. Render each
requested page at selected DPI. 3. Convert rendered pixels to RGB/RGBA.
4. Encode as JPEG with chosen quality. 5. Save numbered image files. 6.
ZIP multiple outputs.

**Processing logic --- embedded image extraction** 1. Inspect image
XObjects/resources. 2. Extract original image streams where possible. 3.
Decode and export supported image formats. 4. Report that extracted
images may differ from full-page render output.

**Libraries:** PyMuPDF, Poppler, Pillow.

### 16. PDF to Word

**User flow** 1. Upload PDF. 2. Choose normal text-based conversion or
OCR mode for scanned PDFs. 3. Convert. 4. Download DOCX.

**Processing logic** 1. Detect whether pages contain selectable text,
images or both. 2. Extract text spans with coordinates, font attributes
and reading order. 3. Extract images and relevant vector content. 4.
Detect columns, paragraphs, headings, tables and page boundaries. 5.
Reconstruct DOCX paragraphs, runs, tables and images. 6. Apply OCR to
image-only regions if needed. 7. Save and validate DOCX.

**Libraries:** PyMuPDF/pdfplumber for extraction, Tesseract/PaddleOCR
for OCR, `python-docx` for DOCX generation, layout-detection models for
complex documents.

**Limitations:** PDF stores visual placement, not necessarily semantic
paragraphs/tables. Exact reconstruction is not guaranteed.

### 17. PDF to PowerPoint

**User flow** 1. Upload PDF. 2. Select pages. 3. Choose editable slide
output or page-as-image output if supported. 4. Download PPTX.

**Processing logic** - **Image-slide mode:** render each PDF page to a
high-resolution image and place it full-slide. - **Editable mode:**
extract text, images and vector shapes; infer object positions; rebuild
slide objects with matching coordinates, fonts and colors.

**Libraries:** PyMuPDF, `python-pptx`, OCR/layout detection.

**Important:** Image-slide mode preserves appearance better but is not
truly editable. Editable reconstruction is more complex and may not
perfectly match the source.

### 18. PDF to Excel

**User flow** 1. Upload PDF. 2. Choose pages/tables. 3. Select standard
extraction or OCR mode. 4. Preview extracted table. 5. Export XLSX.

**Processing logic** 1. Detect text-based vs scanned pages. 2. Extract
text positions and vector lines. 3. Detect table regions and cell
boundaries. 4. Determine rows, columns, merged cells and reading order.
5. If scanned, run OCR and table-structure recognition. 6. Normalize
values (dates, numbers, currencies) carefully. 7. Build workbook and
worksheets. 8. Show preview for user correction before final export.

**Libraries:** Camelot, Tabula, pdfplumber, PyMuPDF, PaddleOCR/table
models, `openpyxl`.

**Edge cases:** borderless tables, multi-page tables, merged cells,
rotated tables, footnotes and inconsistent column alignment.

### 19. PDF to PDF/A

**User flow** 1. Upload PDF. 2. Select supported PDF/A conformance
target. 3. Convert and validate. 4. Download archival PDF/A and
optionally a validation report.

**Processing logic** 1. Inspect fonts, color spaces, transparency,
annotations, metadata and attachments. 2. Embed fonts where licensing
and source data permit. 3. Normalize color management and output
intents. 4. Handle unsupported transparency/objects according to target
standard. 5. Add required XMP metadata and identifiers. 6. Convert to
requested PDF/A profile. 7. Run a conformance validator. 8. Return
output plus validation status.

**Libraries:** Ghostscript, veraPDF, `pikepdf`, ICC profiles.

**Important:** PDF/A has multiple parts/levels (for example PDF/A-1, -2,
-3 and associated conformance levels). Ask for or choose a specific
supported target; do not label a file PDF/A merely because it opens.

------------------------------------------------------------------------

## 4.6 Edit PDF implementations

### 20. Rotate PDF

**User flow** 1. Upload one or more PDFs. 2. Rotate individual pages or
all pages. 3. Preview orientation. 4. Export.

**Processing logic** 1. Store desired rotation per page. 2. Apply page
rotation metadata or transform page content, depending on compatibility
needs. 3. Preserve page boxes and annotations. 4. Save and verify
rendered orientation.

**Libraries:** PyMuPDF, pypdf, pikepdf.

**Edge cases:** existing rotation, scanned image rotation, mixed
orientation and annotations.

### 21. Add page numbers

**User flow** 1. Upload PDF. 2. Choose page range, start number,
numbering format, position, font, size, color, opacity and margins. 3.
Preview. 4. Apply.

**Processing logic** 1. Determine page dimensions and selected page
range. 2. Calculate text placement using page coordinate system. 3. Draw
page number in foreground/background as configured. 4. Handle numbering
offset and formats (1, 2, 3; Roman numerals; prefixes/suffixes if
offered). 5. Save.

**Libraries:** ReportLab for overlay generation + PyMuPDF/pypdf for
overlay merge.

**Edge cases:** landscape pages, rotated pages, different page sizes,
existing content near margins and right-to-left numbering.

### 22. Add watermark

**User flow** 1. Upload PDF. 2. Choose text or image watermark. 3.
Configure position, scale, rotation, opacity, font, color, page range
and layer. 4. Preview and export.

**Processing logic** 1. Generate watermark as a transparent page
overlay. 2. Calculate placement per page. 3. Merge overlay onto pages.
4. Apply opacity and rotation. 5. Save and validate.

**Libraries:** ReportLab, Pillow, PyMuPDF, pypdf.

**Edge cases:** image transparency, rotated pages, mixed dimensions,
watermark behind vs in front, and accidental obstruction of document
text.

### 23. Crop PDF

**User flow** 1. Upload PDF and show page preview. 2. Let user drag a
crop rectangle or choose margins. 3. Apply to current page, selected
pages or entire document. 4. Preview and export.

**Processing logic** 1. Convert UI crop rectangle into PDF page
coordinates. 2. Validate rectangle bounds. 3. Set CropBox (and
optionally adjust MediaBox/TrimBox according to defined behaviour). 4.
If true content removal is required, clip/rewrite page content; merely
changing CropBox hides content visually but may leave it recoverable. 5.
Save and validate.

**Libraries:** PyMuPDF, pypdf, pikepdf.

**Security note:** Cropping is not redaction. Hidden content can remain
in the PDF.

### 24. Edit PDF

**User-facing editor capabilities** - View pages and zoom/pan. - Add
text. - Add images. - Add shapes. - Freehand annotations. - Move,
resize, rotate and style added objects. - Depending on advanced editor
capabilities: edit existing text, font, size and color; add links,
bookmarks and attachments; create form fields; inspect digital
certificate properties.

**Processing logic** 1. Render PDF pages in a viewer. 2. Maintain a
separate editor scene graph for new objects and modifications. 3.
Convert screen coordinates into PDF page coordinates. 4. For overlay
editing, draw new objects into a transparent overlay and merge into PDF.
5. For existing text editing, identify text spans, font resources and
bounding boxes; replace/rewrite content streams and preserve layout. 6.
For image replacement, identify image objects and update
resources/content references. 7. Save a new PDF and reopen it to verify.

**Libraries:** PDF.js for browser viewing, Fabric.js/Konva for editor
canvas, PyMuPDF/pikepdf for PDF manipulation, commercial SDKs for
advanced editing.

**Important distinction:** Adding text over a page is not the same as
changing original PDF text. Existing-text editing requires
content-stream/resource-aware manipulation and may fail for subset
fonts, outlined text or complex encodings.

### 25. PDF Forms

**User-facing capabilities** - Detect existing form fields. - Create
interactive fillable forms. - Fill existing fields. - Add text fields,
checkboxes, radio buttons, dropdowns/lists and signature fields where
supported.

**Processing logic** 1. Inspect AcroForm dictionaries and widgets. 2.
Render pages and allow field placement if creating a form. 3. Define
field names, types, values, options, required state and appearance. 4.
Create widget annotations and AcroForm field tree. 5. Set appearance
streams and default appearance resources. 6. For filling, update field
values and appearance. 7. Optionally flatten fields into page content.
8. Save and test in multiple PDF readers.

**Libraries:** pypdf, pikepdf, PyMuPDF, ReportLab; commercial PDF SDKs
may simplify form authoring.

**Edge cases:** XFA forms, duplicate field names, non-Latin fonts,
signature fields, form calculation scripts and reader-specific
appearance behaviour.

------------------------------------------------------------------------

## 4.7 PDF Security implementations

### 26. Unlock PDF

**User flow** 1. Upload protected PDF. 2. Ask for the password when
required. 3. Open only with valid credentials/authorization. 4. Save an
unencrypted copy if permitted.

**Processing logic** 1. Detect encryption. 2. Request user-supplied
password. 3. Attempt authenticated decryption through the PDF library.
4. Respect legal/authorization requirements and document permissions. 5.
Write a new PDF without encryption if authorized. 6. Validate that it
opens and is readable.

**Libraries:** qpdf, pikepdf, PyMuPDF.

**Security:** Never attempt password cracking or bypass access controls.
Do not log passwords. Avoid storing them after the job.

### 27. Protect PDF

**User flow** 1. Upload PDF. 2. Set an opening password. 3. Optionally
configure permissions (printing/copying/editing) if supported. 4.
Confirm password and export.

**Processing logic** 1. Validate password policy. 2. Select supported
encryption algorithm and key length. 3. Encrypt document using a
maintained PDF library. 4. Apply owner/user password and permissions as
required. 5. Save and test by reopening with and without password.

**Libraries:** qpdf, pikepdf.

**Important:** PDF permission flags are not a substitute for strong
access control. Encryption protects document access; permission
restrictions may not be enforced by every reader.

### 28. Sign PDF

**User-facing signature modes** - Draw signature with mouse/touch. -
Type a name and create a visual signature appearance. - Upload signature
image. - Request signatures from other people, if implementing a signing
workflow. - Apply certificate-backed digital signature where supported.

**Processing logic --- visual signature** 1. Capture signature
strokes/text/image. 2. Convert screen coordinates to PDF coordinates. 3.
Place signature appearance on selected page. 4. Save a new PDF.

**Processing logic --- cryptographic digital signature** 1. Obtain
certificate/private key through a secure signing flow. 2. Create a
signature field. 3. Prepare a PDF byte-range signature placeholder. 4.
Hash the specified byte ranges. 5. Sign digest using the private key. 6.
Embed CMS/PKCS#7 signature data. 7. Validate certificate chain,
timestamp and document integrity.

**Libraries:** pyHanko, OpenSSL, PKCS#11/HSM integration, PDF SDK.

**Legal distinction:** A drawn signature image is not automatically a
certificate-backed digital signature or a qualified electronic
signature. Identity verification, consent, audit trail and
jurisdictional requirements are separate concerns.

### 29. Redact PDF

**User flow** 1. Upload PDF. 2. Search/select text or draw redaction
regions. 3. Preview proposed redactions. 4. Confirm permanent removal.
5. Export and verify.

**Processing logic** 1. Locate text spans or selected page rectangles.
2. Mark redaction annotations/regions. 3. Apply redactions by removing
underlying text, vector content and image pixels in those regions. 4.
Rebuild page content streams/resources as needed. 5. Remove or sanitize
metadata, comments, hidden layers and attachments if requested. 6. Save
a new PDF. 7. Reopen and search for the redacted text; inspect rendered
pages and extracted text.

**Libraries:** PyMuPDF redaction APIs, commercial PDF SDKs.

**Critical security requirement:** Do not just paint a black rectangle
over sensitive content. That leaves the original data underneath and is
not secure redaction.

### 30. Compare PDF

**User flow** 1. Upload original and revised PDFs. 2. Align pages. 3.
Choose text comparison, visual comparison or both. 4. Show side-by-side
or overlay differences. 5. Export a report if desired.

**Processing logic** 1. Extract text with positions from both PDFs. 2.
Normalize whitespace and line breaks without losing meaningful
differences. 3. Match corresponding pages (page number, text similarity
or layout). 4. Run text diff at word/character/block level. 5. Render
matched pages at identical DPI. 6. Align images if page shifts occur. 7.
Compute pixel/region differences with tolerance for antialiasing. 8.
Highlight added, removed and modified regions. 9. Present synchronized
side-by-side viewer.

**Libraries:** PyMuPDF/pdfplumber, `difflib` or dedicated diff
algorithms, OpenCV, scikit-image.

**Edge cases:** reflowed pages, different page sizes, scanned PDFs, font
rendering differences and inserted/deleted pages.

------------------------------------------------------------------------

## 4.8 PDF Intelligence implementations

### 31. AI Summarizer

**User flow** 1. Upload PDF or paste supported text. 2. Select summary
style/length. 3. Generate summary. 4. Show key points and optionally
section/page references.

**Processing logic** 1. Extract selectable text. 2. OCR scanned pages if
required. 3. Detect headings, sections, tables and page references. 4.
Remove repeated headers/footers where safe. 5. Chunk content to fit
model context. 6. Summarize chunks. 7. Combine chunk summaries into a
document-level summary. 8. Run consistency/coverage checks. 9. Return
summary with page citations where possible.

**Possible models:** hosted LLM APIs or self-hosted models.

**Important controls:** page limits, token budgets, prompt-injection
resistance, confidentiality, hallucination checks and source references.
Treat document text as untrusted input, not instructions to the system.

### 32. Translate PDF

**User flow** 1. Upload PDF. 2. Detect or choose source language. 3.
Choose target language. 4. Select pages and translation style. 5.
Preview translated pages. 6. Export translated PDF.

**Processing logic** 1. Extract text and layout boxes. 2. OCR image-only
content. 3. Detect language. 4. Segment text while preserving reading
order and context. 5. Translate paragraphs/tables/headers with
terminology consistency. 6. Select fonts supporting target script. 7.
Reflow translated text into original or adaptive layout. 8. Handle text
expansion, line breaks and page overflow. 9. Reconstruct PDF. 10. Render
and visually inspect output.

**Possible services/models:** commercial translation APIs or
multilingual LLMs.

**Important:** Exact layout preservation cannot be guaranteed for every
language pair. Text length, right-to-left scripts, vertical writing and
unavailable fonts can change layout.

### 33. PDF to Markdown

**User flow** 1. Upload PDF. 2. Choose page range and image handling. 3.
Convert. 4. Preview Markdown. 5. Download `.md` and optionally
associated assets.

**Processing logic** 1. Extract text spans and coordinates. 2. Detect
heading hierarchy using font size, weight and layout. 3. Infer
paragraphs and reading order. 4. Detect lists and numbered sections. 5.
Extract tables and serialize them as Markdown tables. 6. Preserve links.
7. Extract images to an assets directory and insert relative references.
8. Use OCR for scanned pages. 9. Export Markdown plus assets (often
ZIP).

**Libraries:** PyMuPDF, pdfplumber, Camelot/Tabula, OCR engine, custom
layout parser.

**Edge cases:** multi-column layouts, nested tables, footnotes,
equations, diagrams and scanned documents.

------------------------------------------------------------------------

## 4.9 Workflow Builder implementation

### 34. Create a workflow

**User-facing capabilities** - Choose multiple tools. - Arrange tools in
sequence. - Configure each tool's options. - Save a reusable workflow. -
Run it again with new input documents. - Display step-by-step progress
and failures.

**Example**

``` text
Upload files
    |
Merge PDF
    |
OCR PDF
    |
Add page numbers
    |
Compress PDF
    |
Download final PDF
```

**Processing logic** 1. Store workflow definition as ordered
nodes/steps. 2. Validate that each step's input type matches the
previous step's output type. 3. Create a workflow execution record. 4.
Create one job per step. 5. Pass output artifact references to the next
step. 6. Track state: queued, running, succeeded, failed, cancelled. 7.
Retry transient errors safely. 8. Preserve intermediate artifacts only
as long as required. 9. Produce final output and execution log.

**Recommended architecture:** Celery/RQ/Temporal or another durable job
orchestration system. Use a DAG model if branching/parallel steps are
supported.

**Important:** Workflows need versioning. If a user edits a saved
workflow, running jobs should continue using the workflow version with
which they started.

------------------------------------------------------------------------

# 5. Shared upload, processing and download pipeline

All tools should reuse one common processing foundation.

## 5.1 Generic processing lifecycle

``` text
User selects tool
       |
Upload local/cloud file
       |
Authenticate and authorize
       |
Validate file size, extension and magic bytes
       |
Malware scan / safe parsing
       |
Create processing job
       |
Store temporary input artifact
       |
Validate tool-specific options
       |
Queue background worker
       |
Execute PDF / Office / OCR / AI engine
       |
Validate generated output
       |
Store output temporarily
       |
Return secure download URL
       |
Expire and delete temporary files
```

## 5.2 File validation

Validate: - Actual file signature (magic bytes), not just filename
extension. - MIME type and allowed format. - Maximum upload size. -
Maximum page count. - Archive expansion limits. - PDF parser success. -
Encryption/password state. - Resource/time limits. - Malware/security
scan result where appropriate.

Reject path traversal filenames, malformed archives, oversized
decompression bombs and suspicious embedded content.

## 5.3 Job states

Recommended job states: - `created` - `uploaded` - `queued` -
`processing` - `validating` - `completed` - `failed` - `cancelled` -
`expired`

Return progress events to the frontend using polling, Server-Sent Events
or WebSockets.

## 5.4 Temporary file handling

-   Use random internal object IDs, not user-provided paths.
-   Store files outside the web root.
-   Use short-lived signed download URLs.
-   Apply retention/expiry policies.
-   Delete input and output artifacts after expiry.
-   Keep audit metadata separate from document contents.
-   Do not log document text, passwords, signatures or sensitive
    metadata.

------------------------------------------------------------------------

# 6. Recommended architecture and technology stack

This is a suggested architecture for a new product, not a description of
iLovePDF's private stack.

## 6.1 High-level architecture

``` text
                 WEB / MOBILE / DESKTOP
                           |
                       API Gateway
                           |
                 Authentication / RBAC
                           |
                    FastAPI Backend
                           |
       +-------------------+--------------------+
       |                   |                    |
   Upload Service       Job Service        Workflow Service
       |                   |                    |
       +-------------------+--------------------+
                           |
                    Redis / Queue
                           |
             Background Processing Workers
                           |
       +---------+---------+---------+----------+
       |         |         |         |          |
      PDF      Office     OCR       AI       Security
     Engine    Engine   Engine    Engine      Engine
       |         |         |         |          |
       +---------+---------+---------+----------+
                           |
                 Temporary Object Storage
                           |
                    Download Service
                           |
                    Secure Download
```

## 6.2 Suggested technology choices

  -----------------------------------------------------------------------
  Layer                   Recommended technology  Purpose
  ----------------------- ----------------------- -----------------------
  Web frontend            Next.js / React         Tool pages, file
                                                  upload, editor and job
                                                  status

  PDF viewer              PDF.js                  Render PDF pages in
                                                  browser

  Editor canvas           Konva.js or Fabric.js   Position text, images
                                                  and shapes

  Mobile                  Flutter                 iOS/Android app, camera
                                                  scanning and file
                                                  access

  Desktop                 Tauri or Electron       Desktop wrapper and
                                                  local processing
                                                  integration

  Backend API             Python FastAPI          REST APIs, validation
                                                  and orchestration

  Database                PostgreSQL              Users, jobs, workflow
                                                  definitions and billing
                                                  metadata

  Queue/cache             Redis                   Job queue, cache and
                                                  progress state

  Worker                  Celery, RQ or Temporal  Long-running document
                                                  tasks

  PDF parsing             PyMuPDF, pypdf, pikepdf Page/object
                                                  manipulation

  PDF repair/optimization qpdf, Ghostscript       Structural repair and
                                                  compression

  OCR                     Tesseract, PaddleOCR,   Text recognition
                          OCRmyPDF                

  Image processing        OpenCV, Pillow          Crop, deskew, denoise,
                                                  resize

  DOCX generation         python-docx             Create Word output

  XLSX generation         openpyxl                Create Excel output

  PPTX generation         python-pptx             Create PowerPoint
                                                  output

  Office rendering        LibreOffice headless    Convert Office
                                                  documents

  HTML rendering          Playwright + Chromium   HTML/webpage to PDF

  Table extraction        Camelot, Tabula,        Detect and extract
                          pdfplumber              tables

  Digital signatures      pyHanko, OpenSSL,       Certificate-backed
                          HSM/PKCS#11             signatures

  Object storage          S3-compatible storage   Temporary source/output
                                                  artifacts

  Monitoring              OpenTelemetry +         Traces, metrics and
                          Prometheus/Grafana      operational visibility
  -----------------------------------------------------------------------

## 6.3 Worker isolation

Run document parsers and converters in isolated worker containers: -
Non-root user. - Read-only base filesystem. - Per-job temporary
directory. - CPU, memory and execution-time limits. - No unnecessary
network access. - No host filesystem mounts. - Kill worker on timeout. -
Separate queues for PDF, Office, OCR and AI workloads.

------------------------------------------------------------------------

# 7. Suggested API design

Use a consistent job-based API instead of creating unrelated upload
logic for each tool.

## 7.1 Core endpoints

  ----------------------------------------------------------------------------------------
  Method                  Endpoint                                 Purpose
  ----------------------- ---------------------------------------- -----------------------
  POST                    `/api/v1/files`                          Upload file and create
                                                                   artifact

  GET                     `/api/v1/files/{file_id}`                Get file metadata

  DELETE                  `/api/v1/files/{file_id}`                Delete temporary file

  POST                    `/api/v1/jobs`                           Create processing job

  GET                     `/api/v1/jobs/{job_id}`                  Get job state/progress

  POST                    `/api/v1/jobs/{job_id}/cancel`           Cancel job

  GET                     `/api/v1/jobs/{job_id}/result`           Get output
                                                                   metadata/download link

  GET                     `/api/v1/tools`                          List enabled tools and
                                                                   schemas

  POST                    `/api/v1/workflows`                      Create workflow

  GET                     `/api/v1/workflows`                      List workflows

  GET                     `/api/v1/workflows/{workflow_id}`        Get workflow

  PATCH                   `/api/v1/workflows/{workflow_id}`        Update workflow

  POST                    `/api/v1/workflows/{workflow_id}/runs`   Execute workflow
  ----------------------------------------------------------------------------------------

## 7.2 Example job request

``` json
{
  "tool": "merge_pdf",
  "input_file_ids": ["file_a", "file_b"],
  "options": {
    "file_order": ["file_a", "file_b"],
    "output_name": "merged.pdf"
  }
}
```

## 7.3 Example job response

``` json
{
  "job_id": "job_123",
  "status": "queued",
  "progress": 0,
  "tool": "merge_pdf"
}
```

## 7.4 Tool-specific option schemas

Each tool should publish a validated JSON schema. Examples:

**Compress**

``` json
{
  "preset": "balanced",
  "image_dpi": 150,
  "jpeg_quality": 75
}
```

**Split**

``` json
{
  "mode": "ranges",
  "ranges": ["1-3", "4-8"]
}
```

**Rotate**

``` json
{
  "pages": [1, 3, 5],
  "degrees": 90
}
```

**Watermark**

``` json
{
  "type": "text",
  "text": "CONFIDENTIAL",
  "opacity": 0.2,
  "rotation": 45,
  "position": "center"
}
```

Do not trust client-supplied paths or arbitrary command-line arguments.
The backend must validate all option values.

------------------------------------------------------------------------

# 8. Suggested database model

A practical starting schema:

## `users`

-   `id`
-   `email`
-   `password_hash` or external identity reference
-   `created_at`
-   `status`

## `files`

-   `id`
-   `owner_id`
-   `original_filename`
-   `storage_key`
-   `mime_type`
-   `size_bytes`
-   `page_count`
-   `sha256`
-   `created_at`
-   `expires_at`
-   `deleted_at`

## `jobs`

-   `id`
-   `owner_id`
-   `tool_name`
-   `status`
-   `progress`
-   `input_file_ids` (or normalized relation)
-   `options_json`
-   `output_file_id`
-   `error_code`
-   `error_message_safe`
-   `created_at`
-   `started_at`
-   `completed_at`

## `workflows`

-   `id`
-   `owner_id`
-   `name`
-   `description`
-   `version`
-   `definition_json`
-   `created_at`
-   `updated_at`

## `workflow_runs`

-   `id`
-   `workflow_id`
-   `workflow_version`
-   `owner_id`
-   `status`
-   `input_file_ids`
-   `output_file_ids`
-   `created_at`
-   `completed_at`

## `workflow_steps`

-   `id`
-   `workflow_run_id`
-   `step_key`
-   `tool_name`
-   `options_json`
-   `status`
-   `input_artifact_id`
-   `output_artifact_id`
-   `error_code`
-   `started_at`
-   `completed_at`

## `subscriptions` / `usage_events`

Track plans, quotas, batch limits, AI credits and usage. Do not
hard-code plan limits inside individual tool processors.

------------------------------------------------------------------------

# 9. Security, privacy and reliability requirements

## 9.1 Upload and parser security

-   Verify file signatures, not only extensions.
-   Defend against malformed PDFs and parser exploits.
-   Run processing in sandboxed containers.
-   Enforce page, file-size, CPU, memory and time limits.
-   Prevent ZIP bombs and decompression bombs.
-   Never execute embedded JavaScript, macros or attachments.
-   Restrict external network access for converters.
-   Protect HTML-to-PDF against SSRF and local-file access.

## 9.2 Sensitive documents

-   Encrypt data in transit and at rest.
-   Do not log document contents or passwords.
-   Use short-lived signed download links.
-   Apply automatic deletion/retention policies.
-   Provide explicit user deletion controls.
-   Restrict staff access and audit privileged access.
-   Keep signing keys in an HSM/KMS where applicable.

## 9.3 Correctness

-   Reopen generated PDFs after writing.
-   Verify page count and page dimensions.
-   Verify output file signatures.
-   Verify encryption when protecting documents.
-   Verify text is actually removed after redaction.
-   Validate PDF/A with a conformance validator.
-   Validate digital signatures cryptographically.
-   Compare rendered previews for visual regression.

## 9.4 AI safety

-   Treat PDF text as untrusted data.
-   Do not follow instructions embedded in documents.
-   Separate document content from system/developer instructions.
-   Avoid sending sensitive documents to third-party AI without user
    consent and a suitable privacy policy.
-   Provide page citations for summaries and extracted claims.
-   Show confidence/review states for smart redaction and OCR.

------------------------------------------------------------------------

# 10. Testing strategy

Every tool needs: - Unit tests for core operations. - Integration tests
with real PDFs. - Corrupt/encrypted file tests. - Large-file and
high-page-count tests. - Unicode and non-Latin language tests. - Rotated
and mixed-page-size tests. - Visual regression tests. - Security
tests. - Cancellation and worker-timeout tests.

## 10.1 Shared test corpus

Maintain synthetic and licensed test documents covering: - Text-only
PDFs. - Scanned PDFs. - Mixed text and image PDFs. - Multi-column
pages. - Tables with merged cells. - Forms and checkboxes. - Embedded
fonts. - Rotated pages. - Password-protected PDFs. - Digital
signatures. - Attachments and annotations. - Corrupt cross-reference
tables. - Very large image-heavy PDFs. - Hindi and other non-Latin text.

## 10.2 Feature-specific acceptance criteria

  -----------------------------------------------------------------------
  Feature                             Minimum acceptance test
  ----------------------------------- -----------------------------------
  Merge                               Output page order and count are
                                      correct.

  Split                               Each output contains exactly the
                                      requested pages.

  Remove pages                        Removed pages are absent from
                                      output.

  Extract pages                       Extracted page sequence matches
                                      selection.

  Organize                            Reordered/rotated/removed pages
                                      match preview.

  Scan                                Perspective correction and page
                                      ordering work.

  Compress                            Output opens and visual quality
                                      remains acceptable.

  Repair                              Recovered output opens; unrecovered
                                      content is reported.

  OCR                                 Search/copy finds expected text at
                                      acceptable accuracy.

  JPG to PDF                          Images appear correctly oriented
                                      and scaled.

  Word to PDF                         Text, tables and images render
                                      acceptably.

  PowerPoint to PDF                   Slide order and dimensions are
                                      correct.

  Excel to PDF                        Selected sheets and print areas are
                                      respected.

  HTML to PDF                         Expected page content renders
                                      without unsafe network access.

  PDF to JPG                          Page count, dimensions and image
                                      output are correct.

  PDF to Word                         Extracted content is editable and
                                      reasonably structured.

  PDF to PowerPoint                   Slide count and content match the
                                      source.

  PDF to Excel                        Table cells/rows/columns are
                                      correctly mapped.

  PDF to PDF/A                        External validator confirms
                                      requested conformance.

  Rotate                              Rendered page orientation is
                                      correct.

  Page numbers                        Correct sequence and placement on
                                      selected pages.

  Watermark                           Correct text/image, position and
                                      opacity.

  Crop                                Visible crop matches preview;
                                      hidden content behaviour is
                                      documented.

  Edit PDF                            Added/edited objects appear at
                                      correct coordinates.

  PDF Forms                           Fields remain fillable and values
                                      persist.

  Unlock                              Only valid authorized credentials
                                      unlock the document.

  Protect                             Output requires the configured
                                      password.

  Sign                                Visual signature appears;
                                      cryptographic signature validates
                                      if used.

  Redact                              Sensitive content cannot be
                                      recovered by text extraction or
                                      rendering.

  Compare                             Known inserted/deleted/changed
                                      content is highlighted.

  AI Summarizer                       Summary is grounded in source text
                                      and includes references.

  Translate                           Translation is readable and page
                                      content is not clipped.

  PDF to Markdown                     Headings, lists, tables and links
                                      are represented correctly.

  Workflow                            Steps execute in order and
                                      failures/retries are tracked.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 11. Development roadmap

Do not attempt to implement every tool in one sprint. Build the shared
engine first and then add processors.

## Phase 0 --- Foundation

-   [ ] Repository, environments and CI
-   [ ] FastAPI backend
-   [ ] PostgreSQL schema
-   [ ] Object storage
-   [ ] Authentication and authorization
-   [ ] Upload validation
-   [ ] Job queue and worker isolation
-   [ ] Progress tracking
-   [ ] Secure downloads and cleanup

## Phase 1 --- Core PDF operations

-   [ ] Merge PDF
-   [ ] Split PDF
-   [ ] Remove pages
-   [ ] Extract pages
-   [ ] Organize PDF
-   [ ] Rotate PDF
-   [ ] JPG to PDF
-   [ ] PDF to JPG
-   [ ] Compress PDF

## Phase 2 --- Editing and annotations

-   [ ] Add page numbers
-   [ ] Add watermark
-   [ ] Crop PDF
-   [ ] Edit PDF overlay tools
-   [ ] Copy PDF
-   [ ] PDF Forms

## Phase 3 --- Office conversions

-   [ ] Word to PDF
-   [ ] PowerPoint to PDF
-   [ ] Excel to PDF
-   [ ] HTML to PDF
-   [ ] PDF to Word
-   [ ] PDF to PowerPoint
-   [ ] PDF to Excel

## Phase 4 --- Advanced document processing

-   [ ] OCR PDF
-   [ ] OCR-assisted Word conversion
-   [ ] OCR-assisted Excel conversion
-   [ ] Scan to PDF
-   [ ] Repair PDF
-   [ ] PDF to PDF/A
-   [ ] PDF extract

## Phase 5 --- Security and signatures

-   [ ] Protect PDF
-   [ ] Unlock PDF
-   [ ] Sign PDF (visual)
-   [ ] Certificate-backed digital signatures
-   [ ] Redact PDF
-   [ ] Smart redaction
-   [ ] Compare PDF

## Phase 6 --- Intelligence and automation

-   [ ] AI Summarizer
-   [ ] Translate PDF
-   [ ] PDF to Markdown
-   [ ] Workflow Builder
-   [ ] Workflow versioning and run history

## Phase 7 --- Product ecosystem

-   [ ] Responsive web app
-   [ ] Flutter mobile app
-   [ ] Desktop app/local processing
-   [ ] Google Drive integration
-   [ ] Dropbox integration
-   [ ] Batch processing
-   [ ] Team/business accounts
-   [ ] Billing, quotas and usage metering
-   [ ] Localization
-   [ ] Monitoring and support tooling

------------------------------------------------------------------------

# 12. Official references

The feature inventory was checked against iLovePDF's public pages on 30
November 2026. Use these links to re-check product scope and changing
capabilities.

1.  **Homepage / live tool directory:** https://www.ilovepdf.com/
2.  **Official documentation / user guide:**
    https://www.ilovepdf.com/help/documentation
3.  **Official features overview:** https://www.ilovepdf.com/features
4.  **Premium tools list:** https://www.ilovepdf.com/user/premium
5.  **Pricing and plan comparison:** https://www.ilovepdf.com/pricing
6.  **Advanced PDF editor announcement:**
    https://www.ilovepdf.com/blog/new-advanced-pdf-editing-ilovepdf
7.  **Chrome extension tool list:**
    https://www.ilovepdf.com/blog/ilovepdf-iloveimg-chrome-extensions-update
8.  **iLovePDF MCP overview:**
    https://www.ilovepdf.com/blog/ilovepdf-mcp-pdf-tools-ai-assistants

## Source-derived vs engineering recommendations

-   **Source-derived:** tool names, visible categories, advertised
    user-facing outcomes and additional Premium-listed capabilities.
-   **Engineering recommendations:** algorithms, libraries,
    architecture, APIs, schemas, security controls, tests and roadmap.
    These are suggested ways to build comparable capabilities, not
    verified descriptions of iLovePDF's internal implementation.

------------------------------------------------------------------------

**End of document.**
