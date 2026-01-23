import os
import sys
import ctypes
from ctypes.util import find_library

# macOS Homebrew support for WeasyPrint
if sys.platform == 'darwin':
    homebrew_lib = '/opt/homebrew/lib'
    if homebrew_lib not in os.environ.get('DYLD_FALLBACK_LIBRARY_PATH', ''):
        os.environ['DYLD_FALLBACK_LIBRARY_PATH'] = f"{homebrew_lib}:" + os.environ.get('DYLD_FALLBACK_LIBRARY_PATH', '')
    
    # Pre-load gobject to help cffi find it
    try:
        ctypes.CDLL(os.path.join(homebrew_lib, 'libgobject-2.0.dylib'))
        ctypes.CDLL(os.path.join(homebrew_lib, 'libpango-1.0.dylib'))
        ctypes.CDLL(os.path.join(homebrew_lib, 'libcairo.dylib'))
    except Exception as e:
        print(f"Warning: Could not pre-load libraries: {e}")

from weasyprint import HTML
from django.template.loader import render_to_string
from django.http import HttpResponse
from io import BytesIO

def generate_visit_receipt_pdf(visit):
    """Generate PDF receipt for clinic visit"""
    
    # Try to find latest medical record for this pet around visit time (or just latest)
    from clinic.models import MedicalRecord
    latest_record = MedicalRecord.objects.filter(pet=visit.pet).order_by('-date').first()
    
    # Generate QR Code for Pet Timeline
    import qrcode
    import base64
    from io import BytesIO
    
    qr = qrcode.QRCode(version=1, box_size=10, border=4)
    # Using example.com for dev, in prod use real domain
    timeline_url = f"https://vettakhirov.uz/timeline/{visit.pet.timeline_uuid}" 
    qr.add_data(timeline_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    
    buffered = BytesIO()
    img.save(buffered, format="PNG")
    qr_code_base64 = base64.b64encode(buffered.getvalue()).decode()

    # Prepare context data
    context = {
        'visit': visit,
        'customer': visit.pet.customer, # Visit has pet, pet has customer
        'pet': visit.pet,
        'diagnosis': latest_record.diagnosis if latest_record else '',
        'treatment': latest_record.treatment if latest_record else '',
        'total_amount': visit.total_amount if hasattr(visit, 'total_amount') else 0,
        'qr_code': qr_code_base64,
    }
    
    # HTML template
    html_string = render_to_string('receipts/visit_receipt.html', context)
    
    # Generate PDF
    pdf_file = BytesIO()
    HTML(string=html_string).write_pdf(pdf_file)
    pdf_file.seek(0)
    
    return pdf_file

def generate_order_receipt_pdf(order):
    """Generate PDF receipt for shop order"""
    
    # Calculate totals
    items_total = sum(item.price * item.quantity for item in order.items.all())
    
    # Calculate potential discount
    subtotal = items_total + order.delivery_fee
    discount = 0
    if subtotal > order.total_price:
        discount = subtotal - order.total_price
    
    context = {
        'order': order,
        'items': order.items.all(),
        'items_total': items_total,
        'delivery_fee': order.delivery_fee,
        'discount': discount,
        'grand_total': order.total_price,
    }

    # Generate Barcode
    try:
        import barcode
        from barcode.writer import ImageWriter
        from io import BytesIO
        import base64
        
        # Use Code128
        code128 = barcode.get_barcode_class('code128')
        rv = BytesIO()
        # Barcode needs font for text usually, but imagewriter might render path outlines or specific system fonts
        # We try to keep it simple. If ImageWriter fails (missing PIL), it will except.
        code = code128(str(order.id), writer=ImageWriter())
        code.write(rv)
        
        barcode_base64 = base64.b64encode(rv.getvalue()).decode('utf-8')
        context['barcode_base64'] = barcode_base64
    except Exception as e:
        print(f"Barcode generation failed: {e}")
        context['barcode_base64'] = None
    
    # HTML template
    html_string = render_to_string('receipts/order_receipt.html', context)
    
    # Generate PDF
    pdf_file = BytesIO()
    HTML(string=html_string).write_pdf(pdf_file)
    pdf_file.seek(0)
    
    return pdf_file

def pdf_response(pdf_file, filename, inline=False):
    """Create HTTP response for PDF preview or download"""
    response = HttpResponse(pdf_file, content_type='application/pdf')
    disposition = 'inline' if inline else 'attachment'
    response['Content-Disposition'] = f'{disposition}; filename="{filename}"'
    return response


def generate_analysis_pdf(record):
    """Generate PDF for Medical Analysis Results"""
    
    # Process indicators_data to determine High/Low
    # Expecting record.analysis_data to be a dict: { "wbc": 18.5, "rbc": 4.5 }
    # And we need to fetch the template to know ranges
    
    # Use the first available template for now or linked one if we had that field
    # For simplicity, we'll try to guess based on keys or just render as is
    
    # Let's assume record.description contains the Template Name or we search one?
    # Or better: we iterate the stored data details if it has schema structure.
    # Current implementation in MedicalRecord.analysis_data is just dynamic JSON.
    
    # We will format the data for the template
    results = []
    data = record.analysis_data or {}
    
    # Simple formatter if no schema validation yet
    for key, value in data.items():
        # Heuristic for status (just demo logic)
        status = 'NORMAL'
        try:
            val_float = float(value)
            # Demo ranges
            if key == 'wbc':
                if val_float > 17.0: status = 'HIGH'
                elif val_float < 6.0: status = 'LOW'
        except:
            pass
            
        results.append({
            "label": key.upper(),
            "value": value,
            "unit": "unit",
            "min": "6.0" if key=='wbc' else "?",
            "max": "17.0" if key=='wbc' else "?",
            "status": status
        })
        
    context = {
        'pet': record.pet,
        'date': record.date,
        'doctor_name': record.veterinarian.full_name if record.veterinarian else "VetClinic Bot",
        'results': results
    }
    
    html_string = render_to_string('reports/analysis_report.html', context)
    
    pdf_file = BytesIO()
    HTML(string=html_string).write_pdf(pdf_file)
    pdf_file.seek(0)
    return pdf_file

def generate_prescription_pdf(prescription):
    """Generate PDF for E-Prescription"""
    
    items = prescription.items.all()
    
    context = {
        'pet': prescription.medical_record.pet,
        'date': prescription.created_at,
        'doctor_name': prescription.medical_record.veterinarian.full_name if prescription.medical_record.veterinarian else "VetClinic Bot",
        'items': items,
        'notes': prescription.notes
    }
    
    html_string = render_to_string('reports/prescription.html', context)
    
    pdf_file = BytesIO()
    HTML(string=html_string).write_pdf(pdf_file)
    pdf_file.seek(0)
    return pdf_file
