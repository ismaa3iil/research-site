(function () {
  'use strict';

  const spreadsheet = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const documentRelationships = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const packageRelationships = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const xlsxMime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const encoder = new TextEncoder();
  const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

  function escapeXml(text) {
    return text.replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, ' ')
      .replace(/[<>&"']/g, (char) => ({
        '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
      }[char]));
  }

  function column(index) {
    let label = '';
    for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
      label = String.fromCharCode(65 + (n - 1) % 26) + label;
    }
    return label;
  }

  function worksheet(rows) {
    if (rows.length > 1048576) throw new RangeError('A worksheet can contain up to 1,048,576 rows.');
    const content = rows.map((row, i) => {
      if (row.length > 16384) throw new RangeError('A worksheet can contain up to 16,384 columns.');
      const index = i + 1;
      const cells = row.map((value, j) => {
        if (value == null) return '';
        const ref = column(j) + index;
        if (typeof value === 'number' && Number.isFinite(value)) {
          return `<c r="${ref}"><v>${value}</v></c>`;
        }
        if (typeof value === 'boolean') return `<c r="${ref}" t="b"><v>${Number(value)}</v></c>`;
        return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(String(value))}</t></is></c>`;
      }).join('');
      return `<row r="${index}">${cells}</row>`;
    }).join('');
    return `<worksheet xmlns="${spreadsheet}"><sheetData>${content}</sheetData></worksheet>`;
  }

  function documents(sheets) {
    if (!sheets.length) throw new RangeError('A workbook needs at least one worksheet.');
    const workbook = [], relationships = [], contentTypes = [], files = [];
    const usedNames = new Set();
    sheets.forEach(({ name, rows }, index) => {
      const id = index + 1;
      const stem = String(name || `Sheet ${id}`).replace(/[\\/?*\[\]:]/g, ' ')
        .trim().replace(/^'+|'+$/g, '') || `Sheet ${id}`;
      let sheetName = stem.slice(0, 31);
      for (let n = 2; usedNames.has(sheetName.toLowerCase()); n += 1) {
        const suffix = ` (${n})`;
        sheetName = stem.slice(0, 31 - suffix.length) + suffix;
      }
      usedNames.add(sheetName.toLowerCase());
      workbook.push(`<sheet name="${escapeXml(sheetName)}" sheetId="${id}" r:id="rId${id}"/>`);
      relationships.push(`<Relationship Id="rId${id}" Type="${documentRelationships}/worksheet" Target="worksheets/sheet${id}.xml"/>`);
      contentTypes.push(`<Override PartName="/xl/worksheets/sheet${id}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`);
      files.push([`xl/worksheets/sheet${id}.xml`, worksheet(rows)]);
    });
    return [
      ['[Content_Types].xml',
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        contentTypes.join('') + '</Types>'],
      ['_rels/.rels', `<Relationships xmlns="${packageRelationships}"><Relationship Id="rId1" Type="${documentRelationships}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `<workbook xmlns="${spreadsheet}" xmlns:r="${documentRelationships}"><sheets>${workbook.join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', `<Relationships xmlns="${packageRelationships}">${relationships.join('')}</Relationships>`],
      ...files,
    ];
  }

  const crcTable = Array.from({ length: 256 }, (_, index) => {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
    }
    return value;
  });

  function crc32(bytes) {
    let value = 0xffffffff;
    for (const byte of bytes) value = (value >>> 8) ^ crcTable[(value ^ byte) & 255];
    return (value ^ 0xffffffff) >>> 0;
  }

  function zip(documents) {
    const entries = [], directory = [];
    let offset = 0, directoryLength = 0;
    for (const [name, xml] of documents) {
      const path = encoder.encode(name);
      const data = encoder.encode(declaration + xml);
      const crc = crc32(data);
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(12, 33, true); // DOS epoch date, 1980-01-01
      local.setUint32(14, crc, true);
      local.setUint32(18, data.length, true);
      local.setUint32(22, data.length, true);
      local.setUint16(26, path.length, true);
      entries.push(local.buffer, path, data);

      const central = new DataView(new ArrayBuffer(46));
      central.setUint32(0, 0x02014b50, true);
      central.setUint16(4, 20, true);
      central.setUint16(6, 20, true);
      central.setUint16(14, 33, true);
      central.setUint32(16, crc, true);
      central.setUint32(20, data.length, true);
      central.setUint32(24, data.length, true);
      central.setUint16(28, path.length, true);
      central.setUint32(42, offset, true);
      directory.push(central.buffer, path);
      offset += local.byteLength + path.length + data.length;
      directoryLength += central.byteLength + path.length;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, documents.length, true);
    end.setUint16(10, documents.length, true);
    end.setUint32(12, directoryLength, true);
    end.setUint32(16, offset, true);
    return new Blob([...entries, ...directory, end.buffer], { type: xlsxMime });
  }

  function download(filename, sheets) {
    const blob = zip(documents(sheets));
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = /\.xlsx$/i.test(filename) ? filename : filename + '.xlsx';
    document.body.append(anchor);
    try {
      anchor.click();
    } finally {
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    }
  }

  window.CentroidLabXlsx = { download };
})();
