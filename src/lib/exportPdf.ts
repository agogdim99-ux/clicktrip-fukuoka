"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { CellInput, RowInput } from "jspdf-autotable";
import type { AgentResult, DayPlan } from "./agent";
import { SPOQA_REGULAR } from "./fonts/spoqa-regular";
import { SPOQA_BOLD } from "./fonts/spoqa-bold";

const CANVAS = "#f7f1e8";
const ESPRESSO = "#2a211c";
const BRASS = "#af751b";
const ERROR_RED = "#c0392b";
const MUTE = "#8a8178";
const WHITE = "#ffffff";

function catLabel(cat: string) {
  const map: Record<string, string> = {
    food: "맛집", restaurant: "맛집", dessert: "디저트", cafe: "카페",
    shopping: "쇼핑", tourism: "관광", temple: "신사", nature: "자연",
    onsen: "온천",
  };
  return map[cat] || cat;
}

function stars(n: number) {
  return "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));
}

export function exportItineraryPdf(result: AgentResult, tripTitle?: string) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  // 한글 폰트 등록
  doc.addFileToVFS("SpoqaRegular.ttf", SPOQA_REGULAR);
  doc.addFont("SpoqaRegular.ttf", "Spoqa", "normal");
  doc.addFileToVFS("SpoqaBold.ttf", SPOQA_BOLD);
  doc.addFont("SpoqaBold.ttf", "Spoqa", "bold");

  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentW = pageW - margin * 2;

  // 환율
  const rate = result.exchangeRate?.krwPerJpy ?? 8.2;

  function formatCost(costJpy: number) {
    const krw = Math.round(costJpy * rate);
    return `¥${costJpy.toLocaleString()} (₩${krw.toLocaleString()})`;
  }

  // ── 표지 ──
  doc.setFillColor(ESPRESSO);
  doc.rect(0, 0, pageW, 297, "F");

  doc.setFont("Spoqa", "bold");
  doc.setTextColor(WHITE);
  doc.setFontSize(32);
  doc.text("ClickTrip", pageW / 2, 80, { align: "center" });

  doc.setFontSize(14);
  doc.setTextColor(BRASS);
  doc.text("후쿠오카 여행 일정표", pageW / 2, 95, { align: "center" });

  doc.setFont("Spoqa", "normal");
  doc.setFontSize(10);
  doc.setTextColor(WHITE);
  const title = tripTitle || `${result.itinerary.length - 1}박 ${result.itinerary.length}일 여행`;
  doc.text(title, pageW / 2, 115, { align: "center" });

  if (result.exchangeRate) {
    doc.setFontSize(9);
    doc.setTextColor(MUTE);
    doc.text(`환율: ¥1 = ₩${rate.toFixed(2)}`, pageW / 2, 130, { align: "center" });
  }

  doc.setFontSize(8);
  doc.setTextColor(MUTE);
  doc.text(`생성일: ${new Date().toLocaleDateString("ko-KR")}`, pageW / 2, 145, { align: "center" });

  // ── 일차별 페이지 ──
  result.itinerary.forEach((dayPlan: DayPlan) => {
    doc.addPage();

    // 헤더 배경
    doc.setFillColor(ESPRESSO);
    doc.rect(0, 0, pageW, 38, "F");

    // 일차 제목
    doc.setFont("Spoqa", "bold");
    doc.setTextColor(BRASS);
    doc.setFontSize(22);
    doc.text(`${dayPlan.day}일차`, margin, 18);

    // 부제 (있으면)
    if ((dayPlan as unknown as { title?: string }).title) {
      doc.setFont("Spoqa", "normal");
      doc.setFontSize(10);
      doc.setTextColor(WHITE);
      doc.text((dayPlan as unknown as { title: string }).title, margin, 30);
    }

    // 날씨 정보
    if (dayPlan.weather) {
      doc.setFont("Spoqa", "normal");
      doc.setFontSize(9);
      doc.setTextColor(WHITE);
      const wx = `${dayPlan.weather.description} | ${dayPlan.weather.tempMin}~${dayPlan.weather.tempMax}°C`;
      doc.text(wx, pageW - margin, 18, { align: "right" });
      if (dayPlan.weather.rain > 0) {
        doc.setTextColor(ERROR_RED);
        doc.text(`비 ${dayPlan.weather.rain}mm`, pageW - margin, 28, { align: "right" });
      }
    }

    // 장소 테이블
    const rows: RowInput[] = dayPlan.places.map((p, i): CellInput[] => {
      const cost = (p as unknown as { costJpy?: number }).costJpy;
      const costStr = cost ? formatCost(cost) : (p.estimatedCost || "-");
      const isExpensive = cost ? cost >= 15000 : false;
      const costCell: CellInput = isExpensive
        ? { content: costStr, styles: { textColor: ERROR_RED } }
        : costStr;

      return [
        String(i + 1),
        p.timeSlot || "-",
        catLabel(p.category),
        p.name,
        p.description,
        costCell,
      ];
    });

    autoTable(doc, {
      startY: 44,
      margin: { left: margin, right: margin },
      head: [["#", "시간", "분류", "장소", "설명", "예상 비용"]],
      body: rows,
      styles: {
        font: "Spoqa",
        fontStyle: "normal",
        fontSize: 8.5,
        cellPadding: 3,
        textColor: ESPRESSO,
        lineColor: [220, 213, 200],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: BRASS,
        textColor: WHITE,
        fontStyle: "bold",
        fontSize: 8,
      },
      columnStyles: {
        0: { cellWidth: 8, halign: "center" },
        1: { cellWidth: 24, fontStyle: "bold" },
        2: { cellWidth: 16, halign: "center" },
        3: { cellWidth: 32, fontStyle: "bold" },
        4: { cellWidth: "auto" },
        5: { cellWidth: 30, halign: "right" },
      },
      alternateRowStyles: {
        fillColor: [247, 241, 232],
      },
      didParseCell: (data) => {
        // 비용이 높은 곳은 빨간색
        if (data.column.index === 5 && data.section === "body") {
          const raw = data.cell.raw;
          if (raw && typeof raw === "object" && "styles" in raw) {
            const s = (raw as { styles: { textColor?: unknown } }).styles;
            if (s.textColor) {
              data.cell.styles.textColor = [192, 57, 43];
            }
          }
        }
      },
    });

    // 일차별 소계
    const totalJpy = dayPlan.places.reduce((sum, p) => {
      const cost = (p as unknown as { costJpy?: number }).costJpy;
      return sum + (cost || 0);
    }, 0);

    if (totalJpy > 0) {
      const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 200;
      doc.setFont("Spoqa", "bold");
      doc.setFontSize(10);
      doc.setTextColor(ESPRESSO);
      doc.text(
        `${dayPlan.day}일차 합계: ${formatCost(totalJpy)}`,
        pageW - margin,
        finalY + 8,
        { align: "right" }
      );
    }
  });

  // ── 마지막 페이지: 총 예산 요약 ──
  doc.addPage();
  doc.setFillColor(ESPRESSO);
  doc.rect(0, 0, pageW, 38, "F");

  doc.setFont("Spoqa", "bold");
  doc.setTextColor(BRASS);
  doc.setFontSize(22);
  doc.text("예산 요약", margin, 22);

  const summaryRows = result.itinerary.map((dayPlan: DayPlan) => {
    const totalJpy = dayPlan.places.reduce((sum, p) => {
      const cost = (p as unknown as { costJpy?: number }).costJpy;
      return sum + (cost || 0);
    }, 0);
    return [
      `${dayPlan.day}일차`,
      `${dayPlan.places.length}곳`,
      formatCost(totalJpy),
    ];
  });

  const grandTotalJpy = result.itinerary.reduce((sum, d) => {
    return sum + d.places.reduce((s, p) => {
      const cost = (p as unknown as { costJpy?: number }).costJpy;
      return s + (cost || 0);
    }, 0);
  }, 0);

  summaryRows.push(["합계", "", formatCost(grandTotalJpy)]);

  autoTable(doc, {
    startY: 46,
    margin: { left: margin, right: margin },
    head: [["일차", "방문 장소", "예상 비용"]],
    body: summaryRows,
    styles: {
      font: "Spoqa",
      fontStyle: "normal",
      fontSize: 10,
      cellPadding: 4,
      textColor: ESPRESSO,
    },
    headStyles: {
      fillColor: BRASS,
      textColor: WHITE,
      fontStyle: "bold",
    },
    didParseCell: (data) => {
      if (data.section === "body" && data.row.index === summaryRows.length - 1) {
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.fillColor = [247, 241, 232];
      }
    },
  });

  // 페이지 번호
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("Spoqa", "normal");
    doc.setFontSize(7);
    doc.setTextColor(MUTE);
    doc.text(`ClickTrip 후쿠오카  ·  ${i} / ${totalPages}`, pageW / 2, 290, { align: "center" });
  }

  doc.save("clicktrip-fukuoka-일정표.pdf");
}
