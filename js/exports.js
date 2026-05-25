import { APPOINTMENT_PERIODS, DAY_AVAILABILITY, ORIENTATION_SLOTS, WEEK_DAYS } from "./config.js";
import { getAppointments } from "./storage.js";

const FILE_BASE_NAME = "horario_clinica_fametro";

function isTimeAvailable(day, time) {
  return DAY_AVAILABILITY[day]?.includes(time) || false;
}

function getAppointmentsForSlot(appointments, day, slot) {
  return appointments.filter((item) => {
    const matchesTime = item.day === day && item.time === slot.time;
    const matchesRoom = item.type === slot.room;

    return matchesTime && matchesRoom;
  });
}

function isOrientationSlot(day, slot) {
  return ORIENTATION_SLOTS.some((item) => item.day === day && item.time === slot.time && item.room === slot.room);
}

function getScheduleRows() {
  const appointments = getAppointments();

  return APPOINTMENT_PERIODS.flatMap((period) => {
    const periodRow = { type: "period", label: period.label };
    const slotRows = period.slots.map((slot) => {
      const cells = WEEK_DAYS.map((day) => {
        if (!isTimeAvailable(day, slot.time)) {
          return { unavailable: true, appointments: [] };
        }

        return {
          unavailable: false,
          appointments: getAppointmentsForSlot(appointments, day, slot),
          orientation: isOrientationSlot(day, slot),
        };
      });

      return { type: "slot", slot, cells };
    });

    return [periodRow, ...slotRows];
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeXml(value) {
  return escapeHtml(value).replace(/'/g, "&apos;");
}

function renderHtmlCell(cell) {
  if (cell.unavailable || cell.appointments.length === 0) {
    return cell.orientation ? '<strong class="orientation-label">ORIENTAÇÃO</strong>' : "";
  }

  return cell.appointments
    .map((appointment) => {
      return `
        <div class="export-appointment">
          <span>${escapeHtml(appointment.therapist || "Psicoterapeuta não informado")} -</span>
          <strong>${escapeHtml(appointment.patient)}</strong>
        </div>
      `;
    })
    .join("");
}

function buildExportHtml() {
  const rows = getScheduleRows()
    .map((row) => {
      if (row.type === "period") {
        return `<tr class="period-row"><td colspan="6">${escapeHtml(row.label)}</td></tr>`;
      }

      return `
        <tr class="slot-row">
          <td class="slot-cell">
            <strong>${escapeHtml(row.slot.time)}</strong>
            <span>(${escapeHtml(row.slot.room.toUpperCase())})</span>
          </td>
          ${row.cells
            .map((cell) => {
              const hasContent = !cell.unavailable && (cell.appointments.length > 0 || cell.orientation);
              const className = hasContent ? "filled-cell" : "blank-cell";
              return `<td class="${className}">${renderHtmlCell(cell)}</td>`;
            })
            .join("")}
        </tr>
      `;
    })
    .join("");

  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <title>Horários Semanais - Clínica Clínica-escola</title>
        <style>
          @page { size: A4 portrait; margin: 5mm; }
          * { box-sizing: border-box; }
          body {
            color: #000;
            font-family: Arial, Helvetica, sans-serif;
            margin: 0;
            overflow: hidden;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .page {
            height: 287mm;
            margin: 0 auto;
            max-width: 200mm;
            overflow: hidden;
            width: 100%;
          }
          table {
            border-collapse: collapse;
            height: 100%;
            table-layout: fixed;
            width: 100%;
          }
          thead {
            display: table-header-group;
          }
          tr {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          th,
          td {
            border: 1.4px solid #000;
            padding: 1px 2px;
            text-align: center;
            vertical-align: middle;
            word-break: break-word;
            overflow: hidden;
          }
          th {
            background: #eeeeee;
            font-size: 11px;
            font-weight: 800;
            line-height: 1.1;
            padding: 3px 2px;
          }
          .title-row th {
            font-size: 16px;
            height: 7mm;
            padding: 3px 2px;
            text-transform: uppercase;
          }
          .header-row th {
            height: 8mm;
          }
          .header-row th:first-child,
          .slot-cell {
            width: 12%;
          }
          .header-row th:not(:first-child) {
            width: 17.6%;
          }
          .period-row td {
            background: #eeeeee;
            font-size: 13px;
            font-weight: 800;
            height: 5mm;
            line-height: 1;
            padding: 2px;
            text-transform: uppercase;
          }
          .slot-row td {
            height: 10.28mm;
            max-height: 10.28mm;
          }
          .slot-cell {
            background: #f7f7f7;
            font-size: 11px;
            line-height: 1.08;
            text-align: left;
          }
          .slot-cell strong,
          .slot-cell span {
            display: block;
          }
          .slot-cell strong {
            font-weight: 800;
          }
          .slot-cell span {
            font-size: 10px;
            margin-top: 1px;
          }
          .blank-cell {
            background: #fff;
          }
          .filled-cell {
            background: #eeeeee;
          }
          .export-appointment {
            font-size: 11px;
            line-height: 1.08;
            margin: 0 auto;
            max-height: 8.4mm;
            overflow: hidden;
          }
          .export-appointment span,
          .export-appointment strong {
            display: block;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .export-appointment strong {
            font-weight: 800;
          }
          .orientation-label {
            display: block;
            font-size: 11px;
            font-weight: 800;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          @media print {
            html,
            body {
              height: 287mm;
              overflow: hidden;
              width: 200mm;
            }
            .page {
              height: 287mm;
              width: 200mm;
            }
            table {
              height: 287mm;
              page-break-after: avoid;
            }
          }
          @media screen {
            body {
              background: #e5e7eb;
              padding: 24px 0;
            }
            .page {
              background: #fff;
              box-shadow: 0 1px 8px rgba(15, 23, 42, 0.18);
              min-height: 287mm;
              padding: 5mm;
            }
          }
        </style>
      </head>
      <body>
        <main class="page">
          <table>
            <thead>
              <tr class="title-row">
                <th colspan="6">CLÍNICA ESCOLA DE PSICOLOGIA</th>
              </tr>
              <tr class="header-row">
                <th>HORÁRIO<br>SALA</th>
                <th>SEGUNDA</th>
                <th>TERÇA</th>
                <th>QUARTA</th>
                <th>QUINTA</th>
                <th>SEXTA</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </main>
      </body>
    </html>
  `;
}

export function exportSchedulePdf() {
  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    alert("Permita pop-ups para gerar o PDF.");
    return;
  }

  printWindow.document.open();
  printWindow.document.write(buildExportHtml());
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

function wText(text, options = {}) {
  const bold = options.bold ? "<w:b/>" : "";
  const size = options.size || "15";

  return `
    <w:r>
      <w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>${bold}<w:sz w:val="${size}"/></w:rPr>
      <w:t>${escapeXml(text)}</w:t>
    </w:r>
  `;
}

function wBreak() {
  return "<w:r><w:br/></w:r>";
}

function wParagraph(runs, align = "center") {
  return `
    <w:p>
      <w:pPr><w:spacing w:before="0" w:after="0" w:line="180" w:lineRule="auto"/><w:jc w:val="${align}"/></w:pPr>
      ${runs}
    </w:p>
  `;
}

function wCell(content, options = {}) {
  const fill = options.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${options.fill}"/>` : "";
  const span = options.span ? `<w:gridSpan w:val="${options.span}"/>` : "";
  const width = options.width || "1666";

  return `
    <w:tc>
      <w:tcPr>
        <w:tcW w:w="${width}" w:type="dxa"/>
        ${span}
        ${fill}
        <w:tcFitText/>
        <w:tcMar><w:top w:w="20" w:type="dxa"/><w:left w:w="20" w:type="dxa"/><w:bottom w:w="20" w:type="dxa"/><w:right w:w="20" w:type="dxa"/></w:tcMar>
        <w:vAlign w:val="center"/>
      </w:tcPr>
      ${content || wParagraph("")}
    </w:tc>
  `;
}

function wRow(cells, height = "390") {
  return `
    <w:tr>
      <w:trPr><w:trHeight w:hRule="exact" w:val="${height}"/></w:trPr>
      ${cells}
    </w:tr>
  `;
}

function renderDocxAppointmentCell(cell) {
  if (cell.unavailable || cell.appointments.length === 0) {
    if (cell.orientation) return wParagraph(wText("ORIENTAÇÃO", { bold: true, size: "12" }));
    return "";
  }

  return cell.appointments
    .map((appointment) => {
      return wParagraph(`${wText(`${appointment.therapist} -`, { size: "12" })}${wBreak()}${wText(appointment.patient, { bold: true, size: "12" })}`);
    })
    .join("");
}

function buildDocumentXml() {
  const title = wRow(wCell(wParagraph(wText("CLÍNICA FAMETRO", { bold: true, size: "24" })), { span: 6, fill: "E7E7E7" }), "360");
  const headers = wRow(
    [
      wCell(wParagraph(`${wText("HORÁRIO", { bold: true, size: "16" })}${wBreak()}${wText("SALA", { bold: true, size: "16" })}`), { fill: "E7E7E7" }),
      ...["SEGUNDA", "TERÇA", "QUARTA", "QUINTA", "SEXTA"].map((day) => {
        return wCell(wParagraph(wText(day, { bold: true, size: "16" })), { fill: "E7E7E7" });
      }),
    ].join(""),
    "430"
  );

  const bodyRows = getScheduleRows()
    .map((row) => {
      if (row.type === "period") {
        return wRow(wCell(wParagraph(wText(row.label, { bold: true, size: "14" })), { span: 6, fill: "E7E7E7" }), "220");
      }

      const slotCell = wCell(
        wParagraph(`${wText(row.slot.time, { bold: true, size: "12" })}${wBreak()}${wText(`(${row.slot.room.toUpperCase()})`, { bold: true, size: "12" })}`, "left"),
        { fill: "F0F0F0" }
      );

      const dayCells = row.cells
        .map((cell) => {
          return wCell(renderDocxAppointmentCell(cell), { fill: cell.unavailable ? "F7F7F7" : "" });
        })
        .join("");

      return wRow(`${slotCell}${dayCells}`);
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body>
        <w:tbl>
          <w:tblPr>
            <w:tblW w:w="5000" w:type="pct"/>
            <w:jc w:val="center"/>
            <w:tblLayout w:type="autofit"/>
            <w:tblBorders>
              <w:top w:val="single" w:sz="8" w:space="0" w:color="000000"/>
              <w:left w:val="single" w:sz="8" w:space="0" w:color="000000"/>
              <w:bottom w:val="single" w:sz="8" w:space="0" w:color="000000"/>
              <w:right w:val="single" w:sz="8" w:space="0" w:color="000000"/>
              <w:insideH w:val="single" w:sz="8" w:space="0" w:color="000000"/>
              <w:insideV w:val="single" w:sz="8" w:space="0" w:color="000000"/>
            </w:tblBorders>
          </w:tblPr>
          <w:tblGrid>
            <w:gridCol w:w="1400"/><w:gridCol w:w="1900"/><w:gridCol w:w="1900"/><w:gridCol w:w="1900"/><w:gridCol w:w="1900"/><w:gridCol w:w="1900"/>
          </w:tblGrid>
          ${title}${headers}${bodyRows}
        </w:tbl>
        <w:sectPr>
          <w:pgSz w:w="11906" w:h="16838"/>
          <w:pgMar w:top="284" w:right="284" w:bottom="284" w:left="284" w:header="0" w:footer="0" w:gutter="0"/>
        </w:sectPr>
      </w:body>
    </w:document>`;
}

function crc32(bytes) {
  let crc = -1;

  for (const byte of bytes) {
    crc ^= byte;

    for (let index = 0; index < 8; index += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }

  return (crc ^ -1) >>> 0;
}

function dosDateTime(date) {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
}

function concatBytes(parts) {
  const length = parts.reduce((total, part) => total + part.length, 0);
  const result = new Uint8Array(length);
  let offset = 0;

  parts.forEach((part) => {
    result.set(part, offset);
    offset += part.length;
  });

  return result;
}

function headerBytes(size) {
  return new Uint8Array(size);
}

function writeHeader(bytes, writes) {
  const view = new DataView(bytes.buffer);
  writes.forEach(([offset, method, value]) => view[method](offset, value, true));
  return bytes;
}

function createZip(files) {
  const encoder = new TextEncoder();
  const now = dosDateTime(new Date());
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  files.forEach((file) => {
    const name = encoder.encode(file.name);
    const data = encoder.encode(file.content);
    const crc = crc32(data);

    const localHeader = writeHeader(headerBytes(30), [
      [0, "setUint32", 0x04034b50],
      [4, "setUint16", 20],
      [6, "setUint16", 0],
      [8, "setUint16", 0],
      [10, "setUint16", now.time],
      [12, "setUint16", now.day],
      [14, "setUint32", crc],
      [18, "setUint32", data.length],
      [22, "setUint32", data.length],
      [26, "setUint16", name.length],
      [28, "setUint16", 0],
    ]);

    localParts.push(localHeader, name, data);

    const centralHeader = writeHeader(headerBytes(46), [
      [0, "setUint32", 0x02014b50],
      [4, "setUint16", 20],
      [6, "setUint16", 20],
      [8, "setUint16", 0],
      [10, "setUint16", 0],
      [12, "setUint16", now.time],
      [14, "setUint16", now.day],
      [16, "setUint32", crc],
      [20, "setUint32", data.length],
      [24, "setUint32", data.length],
      [28, "setUint16", name.length],
      [30, "setUint16", 0],
      [32, "setUint16", 0],
      [34, "setUint16", 0],
      [36, "setUint16", 0],
      [38, "setUint32", 0],
      [42, "setUint32", offset],
    ]);

    centralParts.push(centralHeader, name);
    offset += localHeader.length + name.length + data.length;
  });

  const centralDirectory = concatBytes(centralParts);
  const localFiles = concatBytes(localParts);
  const endHeader = writeHeader(headerBytes(22), [
    [0, "setUint32", 0x06054b50],
    [4, "setUint16", 0],
    [6, "setUint16", 0],
    [8, "setUint16", files.length],
    [10, "setUint16", files.length],
    [12, "setUint32", centralDirectory.length],
    [16, "setUint32", localFiles.length],
    [20, "setUint16", 0],
  ]);

  return concatBytes([localFiles, centralDirectory, endHeader]);
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportScheduleDocx() {
  const files = [
    {
      name: "[Content_Types].xml",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
          <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
          <Default Extension="xml" ContentType="application/xml"/>
          <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
        </Types>`,
    },
    {
      name: "_rels/.rels",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
          <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
        </Relationships>`,
    },
    {
      name: "word/document.xml",
      content: buildDocumentXml(),
    },
  ];

  const zipBytes = createZip(files);
  const blob = new Blob([zipBytes], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });

  downloadBlob(blob, `${FILE_BASE_NAME}.docx`);
}
