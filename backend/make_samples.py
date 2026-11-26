from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "data" / "sample_documents"
OUT.mkdir(parents=True, exist_ok=True)


def invoice_lines():
    return [
        "COMMERCIAL INVOICE",
        "Invoice No: INV-2026-0451",
        "Date: 20/11/2026",
        "Supplier: MedPharma GmbH",
        "Buyer: Gulf Health Distribution LLC",
        "Product: Insulin glargine 100 IU/ml",
        "Batch: GP-24118",
        "Quantity: 500 units",
        "Gross Weight: 1,240 kg",
        "Storage Temperature: 2-8°C",
        "Total Value: 62,500 USD",
    ]


def packing_lines(quantity):
    return [
        "PACKING LIST",
        "Packing List No: PL-2026-0451",
        "Date: 20/11/2026",
        "Supplier: MedPharma GmbH",
        "Buyer: Gulf Health Distribution LLC",
        "Product: Insulin glargine 100 IU/ml",
        "Batch: GP-24118",
        "Quantity: " + str(quantity) + " units",
        "Number of Cartons: 25",
        "Gross Weight: 1,240 kg",
        "Storage Temperature: 2-8°C",
    ]


def write_file(name, lines):
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.pdfgen import canvas

        path = OUT / (name + ".pdf")
        c = canvas.Canvas(str(path), pagesize=A4)
        y = 790
        for i, line in enumerate(lines):
            c.setFont("Helvetica-Bold" if i == 0 else "Helvetica", 16 if i == 0 else 12)
            c.drawString(60, y, line)
            y -= 30 if i == 0 else 22
        c.save()
    except ImportError:
        path = OUT / (name + ".txt")
        path.write_text("\n".join(lines), encoding="utf-8")
    print("Created", path.name)


write_file("invoice_GP-24118", invoice_lines())
write_file("packing_list_GP-24118_mismatch", packing_lines(450))
write_file("packing_list_GP-24118_ok", packing_lines(500))
