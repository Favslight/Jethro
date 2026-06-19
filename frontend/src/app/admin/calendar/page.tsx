'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { parseDateOnly, toDateKey } from '../../../lib/dates';
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Lock, Unlock, 
  Download, FileText, Loader2, RefreshCw
} from 'lucide-react';

type CalendarAppointment = {
  id: string;
  bookingId: string;
  visitorName: string;
  visitorEmail?: string | null;
  visitorPhone?: string | null;
  visitorOrganization?: string | null;
  categoryName?: string | null;
  message?: string | null;
  status: string;
  date: string;
  timeSlot: string;
};

const valueOrDash = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : '-';
};

const buildExportTitle = (dateStr: string) =>
  `Bookings for ${parseDateOnly(dateStr).toLocaleDateString('default', { dateStyle: 'full' })}`;

const buildExportFileName = (dateStr: string, extension: 'pdf' | 'docx') =>
  `jethro-bookings-${dateStr}.${extension}`;

const getExportLines = (dateStr: string, bookings: CalendarAppointment[]) => {
  const lines = [
    'Jethro Mark Da\'ar - Booking Review',
    buildExportTitle(dateStr),
    `Generated: ${new Date().toLocaleString()}`,
    `Total bookings: ${bookings.length}`,
    '',
  ];

  bookings.forEach((booking, index) => {
    lines.push(
      `${index + 1}. ${booking.visitorName}`,
      `Booking ID: ${booking.bookingId}`,
      `Status: ${booking.status}`,
      `Organization: ${valueOrDash(booking.visitorOrganization)}`,
      `Email: ${valueOrDash(booking.visitorEmail)}`,
      `Phone: ${valueOrDash(booking.visitorPhone)}`,
      `Date: ${buildExportTitle(booking.date).replace('Bookings for ', '')}`,
      `Time: ${booking.timeSlot}`,
      `Purpose: ${valueOrDash(booking.categoryName)}`,
      `Meeting details: ${valueOrDash(booking.message)}`,
      ''
    );
  });

  return lines;
};

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const wrapText = (text: string, maxLength: number) => {
  if (!text) return [''];
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxLength && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  });

  if (current) lines.push(current);
  return lines;
};

const escapePdfText = (value: string) =>
  value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

const createPdfBlob = (dateStr: string, bookings: CalendarAppointment[]) => {
  const pages: string[][] = [[]];
  let y = 770;

  const addLine = (line: string, size = 10) => {
    if (y < 55) {
      pages.push([]);
      y = 770;
    }

    pages[pages.length - 1].push(
      `BT /F1 ${size} Tf 50 ${y} Td (${escapePdfText(line)}) Tj ET`
    );
    y -= size + 7;
  };

  addLine('Jethro Mark Da\'ar - Booking Review', 16);
  addLine(buildExportTitle(dateStr), 12);
  addLine(`Generated: ${new Date().toLocaleString()}`, 9);
  addLine(`Total bookings: ${bookings.length}`, 9);
  addLine('', 8);

  bookings.forEach((booking, index) => {
    addLine(`${index + 1}. ${booking.visitorName}`, 12);
    [
      `Booking ID: ${booking.bookingId}`,
      `Status: ${booking.status}`,
      `Organization: ${valueOrDash(booking.visitorOrganization)}`,
      `Email: ${valueOrDash(booking.visitorEmail)}`,
      `Phone: ${valueOrDash(booking.visitorPhone)}`,
      `Date: ${buildExportTitle(booking.date).replace('Bookings for ', '')}`,
      `Time: ${booking.timeSlot}`,
      `Purpose: ${valueOrDash(booking.categoryName)}`,
      `Meeting details: ${valueOrDash(booking.message)}`,
    ].forEach((line) => {
      wrapText(line, 88).forEach((wrappedLine) => addLine(wrappedLine, 10));
    });
    addLine('', 8);
  });

  const objects: string[] = [];
  const pageObjectIds: number[] = [];
  const pageCount = pages.length;

  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push('');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');

  pages.forEach((page) => {
    const content = page.join('\n');
    const contentObjectId = objects.length + 2;
    const pageObjectId = objects.length + 1;
    pageObjectIds.push(pageObjectId);
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObjectId} 0 R >>`);
    objects.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  });

  objects[1] = `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
};

const xmlEscape = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const paragraphXml = (text: string) =>
  `<w:p><w:r><w:t xml:space="preserve">${xmlEscape(text)}</w:t></w:r></w:p>`;

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

const crc32 = (bytes: Uint8Array) => {
  let crc = 0xffffffff;
  bytes.forEach((byte) => {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  });
  return (crc ^ 0xffffffff) >>> 0;
};

const dosDateTime = () => {
  const now = new Date();
  const time =
    (now.getHours() << 11) |
    (now.getMinutes() << 5) |
    Math.floor(now.getSeconds() / 2);
  const date =
    ((now.getFullYear() - 1980) << 9) |
    ((now.getMonth() + 1) << 5) |
    now.getDate();
  return { time, date };
};

const writeUInt16 = (view: DataView, offset: number, value: number) => {
  view.setUint16(offset, value, true);
};

const writeUInt32 = (view: DataView, offset: number, value: number) => {
  view.setUint32(offset, value, true);
};

const toBlobPart = (bytes: Uint8Array): ArrayBuffer =>
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;

const createZipBlob = (files: { name: string; content: string }[], type: string) => {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  const { time, date } = dosDateTime();
  let offset = 0;

  files.forEach((file) => {
    const nameBytes = encoder.encode(file.name);
    const data = encoder.encode(file.content);
    const crc = crc32(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(localHeader.buffer);
    writeUInt32(localView, 0, 0x04034b50);
    writeUInt16(localView, 4, 20);
    writeUInt16(localView, 6, 0);
    writeUInt16(localView, 8, 0);
    writeUInt16(localView, 10, time);
    writeUInt16(localView, 12, date);
    writeUInt32(localView, 14, crc);
    writeUInt32(localView, 18, data.length);
    writeUInt32(localView, 22, data.length);
    writeUInt16(localView, 26, nameBytes.length);
    writeUInt16(localView, 28, 0);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const centralView = new DataView(centralHeader.buffer);
    writeUInt32(centralView, 0, 0x02014b50);
    writeUInt16(centralView, 4, 20);
    writeUInt16(centralView, 6, 20);
    writeUInt16(centralView, 8, 0);
    writeUInt16(centralView, 10, 0);
    writeUInt16(centralView, 12, time);
    writeUInt16(centralView, 14, date);
    writeUInt32(centralView, 16, crc);
    writeUInt32(centralView, 20, data.length);
    writeUInt32(centralView, 24, data.length);
    writeUInt16(centralView, 28, nameBytes.length);
    writeUInt16(centralView, 30, 0);
    writeUInt16(centralView, 32, 0);
    writeUInt16(centralView, 34, 0);
    writeUInt16(centralView, 36, 0);
    writeUInt32(centralView, 38, 0);
    writeUInt32(centralView, 42, offset);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  });

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const endHeader = new Uint8Array(22);
  const endView = new DataView(endHeader.buffer);
  writeUInt32(endView, 0, 0x06054b50);
  writeUInt16(endView, 4, 0);
  writeUInt16(endView, 6, 0);
  writeUInt16(endView, 8, files.length);
  writeUInt16(endView, 10, files.length);
  writeUInt32(endView, 12, centralSize);
  writeUInt32(endView, 16, offset);
  writeUInt16(endView, 20, 0);

  return new Blob([...localParts, ...centralParts, endHeader].map(toBlobPart), { type });
};

const createDocxBlob = (dateStr: string, bookings: CalendarAppointment[]) => {
  const body = getExportLines(dateStr, bookings).map(paragraphXml).join('');
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${body}
    <w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr>
  </w:body>
</w:document>`;

  return createZipBlob(
    [
      {
        name: '[Content_Types].xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
      },
      {
        name: '_rels/.rels',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
      },
      {
        name: 'word/document.xml',
        content: documentXml,
      },
    ],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  );
};

export default function AdminCalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Events from backend
  const [appointments, setAppointments] = useState<CalendarAppointment[]>([]);
  const [blockedDates, setBlockedDates] = useState<any[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<any[]>([]);

  // Selected Day Details
  const [selectedDateStr, setSelectedDateStr] = useState<string>('');
  const [selectedDayEvents, setSelectedDayEvents] = useState<CalendarAppointment[]>([]);
  const [isDayBlocked, setIsDayBlocked] = useState(false);
  const [blockedDateId, setBlockedDateId] = useState<number | null>(null);

  // Load calendar events for current month range
  const loadCalendarEvents = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();

      // Start date: 1st of current month (go back 7 days for safety padding)
      const startDate = toDateKey(new Date(year, month, -7));
      // End date: end of current month (go forward 7 days for padding)
      const endDate = toDateKey(new Date(year, month + 1, 7));

      const res = await api.getDashboardCalendar(startDate, endDate);
      if (res.success) {
        setAppointments(res.appointments || []);
        setBlockedDates(res.blockedDates || []);
        setBlockedSlots(res.blockedTimeSlots || []);
      }
    } catch (err: any) {
      console.error('Failed to load calendar events:', err);
      setError('Failed to fetch calendar information.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCalendarEvents();
  }, [currentDate]);

  // Sync selected day events when appointments/blocks change or date changes
  useEffect(() => {
    if (selectedDateStr) {
      updateSelectedDayDetails(selectedDateStr);
    }
  }, [appointments, blockedDates, blockedSlots, selectedDateStr]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    setSelectedDateStr('');
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    setSelectedDateStr('');
  };

  const updateSelectedDayDetails = (dateStr: string) => {
    const dayApps = appointments.filter(a => a.date === dateStr);
    const blockRec = blockedDates.find(bd => bd.date === dateStr);

    setSelectedDateStr(dateStr);
    setSelectedDayEvents(dayApps);
    setIsDayBlocked(!!blockRec);
    setBlockedDateId(blockRec?.id || null);
  };

  const handleQuickBlockDate = async () => {
    if (!selectedDateStr) return;
    try {
      setRefreshing(true);
      const res = await api.blockDate(selectedDateStr, 'Quick block from calendar');
      if (res.success) {
        await loadCalendarEvents(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to block date.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleQuickUnblockDate = async () => {
    if (!blockedDateId) return;
    try {
      setRefreshing(true);
      const res = await api.unblockDate(blockedDateId);
      if (res.success) {
        await loadCalendarEvents(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to unblock date.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleExportPdf = () => {
    if (!selectedDateStr || selectedDayEvents.length === 0) return;
    downloadBlob(
      createPdfBlob(selectedDateStr, selectedDayEvents),
      buildExportFileName(selectedDateStr, 'pdf')
    );
  };

  const handleExportDocx = () => {
    if (!selectedDateStr || selectedDayEvents.length === 0) return;
    downloadBlob(
      createDocxBlob(selectedDateStr, selectedDayEvents),
      buildExportFileName(selectedDateStr, 'docx')
    );
  };

  // Build Month Calendar Day Grid
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sunday, 6 = Saturday

  const calendarCells: any[] = [];
  
  // Padding cells for previous month days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const prevDate = new Date(year, month, -i);
    calendarCells.push({ date: prevDate, isCurrentMonth: false });
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    const currDate = new Date(year, month, i);
    calendarCells.push({ date: currDate, isCurrentMonth: true });
  }

  // Padding cells for next month days to complete 6-row grid (42 cells)
  const remainingCells = 42 - calendarCells.length;
  for (let i = 1; i <= remainingCells; i++) {
    const nextDate = new Date(year, month + 1, i);
    calendarCells.push({ date: nextDate, isCurrentMonth: false });
  }

  const getStatusDotColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PENDING': return 'bg-amber-500';
      case 'APPROVED': return 'bg-green-500';
      case 'RESCHEDULED': return 'bg-blue-500';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-serif font-bold text-navy-900">
            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex gap-1.5">
            <button
              onClick={handlePrevMonth}
              className="p-1 border border-gray-200 hover:border-gray-300 rounded-sm bg-white text-navy-900 transition-executive"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 border border-gray-200 hover:border-gray-300 rounded-sm bg-white text-navy-900 transition-executive"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <button
          onClick={() => loadCalendarEvents(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:border-gray-300 rounded-sm text-xs font-semibold text-navy-900 transition-executive bg-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-gold-500 ${refreshing ? 'animate-spin' : ''}`} />
          Reload
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-sm">
          {error}
        </div>
      )}

      {/* Split Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Month Grid Card */}
        <div className="lg:col-span-8 bg-white border border-gray-200/60 rounded-sm shadow-executive p-6 space-y-4">
          {/* Day of Week headers */}
          <div className="grid grid-cols-7 text-center text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 pb-2 border-b border-gray-100">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-40 space-y-3">
              <Loader2 className="h-8 w-8 text-gold-500 animate-spin" />
              <span className="text-xs text-gray-500 font-mono uppercase tracking-widest">Loading calendar mesh...</span>
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1.5">
              {calendarCells.map((cell, idx) => {
                const dateStr = toDateKey(cell.date);
                const isToday = toDateKey(new Date()) === dateStr;
                const isSelected = selectedDateStr === dateStr;
                
                // Get events for this cell
                const cellBlocked = blockedDates.some(bd => bd.date === dateStr);
                const cellApps = appointments.filter(a => a.date === dateStr);
                const cellBlockedSlots = blockedSlots.filter(bs => bs.date === dateStr);

                return (
                  <button
                    key={idx}
                    onClick={() => updateSelectedDayDetails(dateStr)}
                    className={`aspect-square p-2 border rounded-sm flex flex-col justify-between text-left transition-executive outline-none relative group ${
                      !cell.isCurrentMonth
                        ? 'bg-slate-50/50 border-gray-100 text-gray-300'
                        : cellBlocked
                        ? 'bg-rose-50/20 border-rose-100 text-rose-800'
                        : 'bg-white border-gray-200 text-navy-900 hover:border-gold-500'
                    } ${isToday ? 'ring-2 ring-gold-500' : ''} ${
                      isSelected ? 'bg-navy-900/5 border-navy-900 ring-1 ring-navy-900' : ''
                    }`}
                  >
                    {/* Day number */}
                    <span className={`text-xs font-mono font-bold ${isToday ? 'text-gold-600' : ''}`}>
                      {cell.date.getDate()}
                    </span>

                    {/* Indicators bar */}
                    <div className="flex flex-wrap items-center gap-1 mt-1">
                      {cellBlocked ? (
                        <span className="text-[8px] uppercase font-mono font-bold text-rose-600 bg-rose-50 px-1 rounded-[2px] leading-tight">Blocked</span>
                      ) : (
                        <>
                          {cellApps.slice(0, 3).map((app, appIdx) => (
                            <span
                              key={appIdx}
                              className={`h-1.5 w-1.5 rounded-full ${getStatusDotColor(app.status)}`}
                              title={`${app.visitorName} (${app.status})`}
                            />
                          ))}
                          {cellBlockedSlots.length > 0 && (
                            <span className="h-1.5 w-1.5 rounded-sm bg-gray-400" title={`${cellBlockedSlots.length} slots blocked`} />
                          )}
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Day Details & Quick Actions Panel */}
        <div className="lg:col-span-4 bg-white border border-gray-200/60 rounded-sm shadow-executive p-6 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="border-b border-gray-100 pb-3">
              <h3 className="font-serif font-bold text-navy-900 text-base">Day Operations</h3>
              <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                {selectedDateStr ? parseDateOnly(selectedDateStr).toLocaleDateString('default', { dateStyle: 'full' }) : 'Select a date on the calendar'}
              </p>
            </div>

            {selectedDateStr ? (
              <div className="space-y-6">
                {/* Block/Unblock Option */}
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-sm space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-navy-900 flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-gold-500" /> Block Whole Day
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 border rounded-full ${isDayBlocked ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                      {isDayBlocked ? 'Blocked' : 'Available'}
                    </span>
                  </div>
                  
                  <p className="text-[11px] text-gray-400 leading-normal">
                    {isDayBlocked 
                      ? 'This day is blocked. Visitors cannot submit booking requests for this entire date.' 
                      : 'Block this entire date to prevent any appointments from being scheduled.'
                    }
                  </p>

                  <button
                    onClick={isDayBlocked ? handleQuickUnblockDate : handleQuickBlockDate}
                    disabled={refreshing}
                    className={`w-full inline-flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-wider py-2 rounded-sm border transition-executive ${
                      isDayBlocked 
                        ? 'border-green-200 hover:border-green-300 text-green-700 bg-white' 
                        : 'border-red-200 hover:border-red-300 text-red-700 bg-white'
                    }`}
                  >
                    {isDayBlocked ? (
                      <>
                        <Unlock className="h-3.5 w-3.5" /> Unblock Date
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" /> Block Date
                      </>
                    )}
                  </button>
                </div>

                {/* Selected Day Bookings */}
                <div className="space-y-3">
                  <div className="flex flex-col gap-3 border-t border-gray-100 pt-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-xs uppercase font-mono tracking-widest text-gray-400 font-bold">Scheduled Meetings</h4>
                        <p className="mt-1 text-[10px] text-gray-400">
                          Export selected-date requests before taking action.
                        </p>
                      </div>
                      <div className="flex flex-shrink-0 gap-1.5">
                        <button
                          type="button"
                          onClick={handleExportPdf}
                          disabled={selectedDayEvents.length === 0}
                          className="inline-flex h-8 items-center justify-center gap-1 rounded-sm border border-gray-200 bg-white px-2 text-[10px] font-bold uppercase tracking-wider text-navy-900 transition-executive hover:border-gold-500 disabled:cursor-not-allowed disabled:opacity-40"
                          title="Download selected day as PDF"
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </button>
                        <button
                          type="button"
                          onClick={handleExportDocx}
                          disabled={selectedDayEvents.length === 0}
                          className="inline-flex h-8 items-center justify-center gap-1 rounded-sm border border-gray-200 bg-white px-2 text-[10px] font-bold uppercase tracking-wider text-navy-900 transition-executive hover:border-gold-500 disabled:cursor-not-allowed disabled:opacity-40"
                          title="Download selected day as DOCX"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          DOCX
                        </button>
                      </div>
                    </div>
                  </div>
                  {selectedDayEvents.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No appointments scheduled for this date.</p>
                  ) : (
                    <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                      {selectedDayEvents.map((app) => (
                        <div
                          key={app.id}
                          className="p-3 border border-gray-150 rounded-sm hover:border-gold-500/30 bg-white flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <Link href={`/admin/appointments/${app.id}`} className="font-mono font-bold text-navy-900 hover:text-gold-600">
                              {app.bookingId}
                            </Link>
                            <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                              <Clock className="h-3 w-3 text-gold-500" /> {app.timeSlot.split(' - ')[0]}
                            </span>
                          </div>
                          <div className="text-xs">
                            <p className="font-bold text-navy-900">{app.visitorName}</p>
                            <p className="text-[10px] text-gray-400">{valueOrDash(app.visitorOrganization)}</p>
                            <p className="text-[10px] text-gray-400">{valueOrDash(app.categoryName)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-xs text-gray-400 space-y-1">
                <CalendarIcon className="h-8 w-8 text-gray-300 mx-auto" />
                <p>Select a date to audit availability coordinates.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
