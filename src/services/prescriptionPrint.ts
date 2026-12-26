import type { Prescription } from '@/types';
import { formatDate } from '@/lib/utils';

export function printPrescription(rx: Prescription) {
  const win = window.open('', '_blank', 'width=860,height=920');
  if (!win) {
    window.print();
    return;
  }

  const rows = rx.medications
    .map(
      (med, idx) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #DCE6E8;font-weight:600;">${idx + 1}. ${escapeHtml(med.name)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #DCE6E8;">${escapeHtml(med.dosage)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #DCE6E8;">${escapeHtml(med.frequency)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #DCE6E8;">${escapeHtml(med.duration)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #DCE6E8;color:#445B5E;">${escapeHtml(med.instructions || '—')}</td>
      </tr>`
    )
    .join('');

  win.document.write(`<!doctype html>
  <html>
    <head>
      <title>Prescription - ${escapeHtml(rx.patientName)} (${rx.id})</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 32px; color: #122628; background: #fff; }
        .sheet { max-width: 780px; margin: 0 auto; border: 1px solid #C9D8DB; border-radius: 10px; overflow: hidden; }
        .header { background: linear-gradient(135deg, #0B3F2B 0%, #0E6A79 100%); color: #fff; padding: 20px 26px; display: flex; justify-content: space-between; align-items: center; }
        .brand { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
        .sub { font-size: 12px; opacity: 0.85; margin-top: 2px; }
        .body { padding: 24px 26px; }
        .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; background: #F4F8F8; padding: 14px 16px; border-radius: 8px; border: 1px solid #DCE6E8; margin-bottom: 20px; font-size: 13px; }
        .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: #667D80; font-weight: 600; margin-bottom: 3px; }
        table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 8px; }
        th { text-align: left; background: #E7F0F1; padding: 9px 8px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.03em; color: #274649; }
        .footer { border-top: 1px solid #DCE6E8; padding: 16px 26px; display: flex; justify-content: space-between; align-items: flex-end; font-size: 12px; color: #597073; }
        @media print { body { padding: 0; } .sheet { border: none; } .no-print { display: none; } }
      </style>
    </head>
    <body>
      <div class="no-print" style="max-width:780px;margin:0 auto 14px;text-align:right;">
        <button onclick="window.print()" style="background:#0E6A79;color:#fff;border:none;padding:9px 18px;border-radius:6px;font-weight:600;cursor:pointer;">Print / Save as PDF</button>
      </div>
      <div class="sheet">
        <div class="header">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="background:#fff;border-radius:10px;padding:4px 6px;display:flex;align-items:center;">
              <img src="${window.location.origin}/images/medilife-mark.png" alt="MediLife" style="height:36px;width:auto;display:block;" />
            </div>
            <div>
              <div class="brand">MediLife – Rural Health Bridge</div>
              <div class="sub">Digital Teleconsultation Prescription</div>
            </div>
          </div>
          <div style="text-align:right;font-size:12px;">
            <div><strong>Rx ID:</strong> ${escapeHtml(rx.id)}</div>
            <div><strong>Date:</strong> ${escapeHtml(formatDate(rx.issuedAt))}</div>
          </div>
        </div>
        <div class="body">
          <div class="meta">
            <div>
              <div class="label">Prescribing Physician</div>
              <div style="font-weight:700;font-size:14px;">${escapeHtml(rx.doctorName)}</div>
              <div>${escapeHtml(rx.doctorQualification)}</div>
              <div>${escapeHtml(rx.doctorSpecialization)}</div>
              <div style="color:#445B5E;">Reg. No: ${escapeHtml(rx.doctorRegNumber)}</div>
            </div>
            <div>
              <div class="label">Patient Details</div>
              <div style="font-weight:700;font-size:14px;">${escapeHtml(rx.patientName)}</div>
              <div>Age: ${rx.patientAge ? `${rx.patientAge} years` : 'Not specified'}</div>
              <div>Location: ${escapeHtml(rx.patientVillage || 'Not specified')}</div>
            </div>
          </div>

          <div style="margin-bottom:18px;">
            <div class="label">Clinical Assessment / Notes</div>
            <p style="margin:4px 0 0;font-size:13.5px;line-height:1.5;">${escapeHtml(rx.clinicalAssessment)}</p>
          </div>

          <div>
            <div class="label">Rx — Prescribed Medications</div>
            <table>
              <thead>
                <tr>
                  <th>Medication</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                  <th>Instructions</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>

          ${
            rx.generalAdvice
              ? `<div style="margin-top:20px;padding:12px 14px;background:#F6FAFB;border-left:3px solid #148E99;border-radius:4px;">
                  <div class="label">Advice & Precautions</div>
                  <p style="margin:4px 0 0;font-size:13px;line-height:1.5;">${escapeHtml(rx.generalAdvice)}</p>
                </div>`
              : ''
          }

          ${
            rx.followUpDate
              ? `<p style="margin-top:16px;font-size:13px;"><strong>Recommended Follow-up:</strong> ${escapeHtml(formatDate(rx.followUpDate))}</p>`
              : ''
          }
        </div>
        <div class="footer">
          <div style="max-width:440px;">
            Note: In a medical emergency, call <strong>112</strong> or ambulance <strong>108</strong> immediately. This digital record is generated via MediLife and must be issued solely by a registered medical practitioner.
          </div>
          <div style="text-align:right;">
            <div style="font-weight:700;color:#122628;">${escapeHtml(rx.doctorName)}</div>
            <div>${escapeHtml(rx.doctorRegNumber)}</div>
          </div>
        </div>
      </div>
    </body>
  </html>`);
  win.document.close();
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
