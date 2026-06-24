// ====== 笔记导出模块 ======
// 使用 html2canvas 直接截取纸张 DOM（不做克隆），所见即所得

import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

async function checkExportAllowed(): Promise<void> {
  try {
    const res = await fetch("/api/export-check", { method: "POST", credentials: "include" });
    if (res.status === 429) throw new Error("导出请求过于频繁，请稍后重试");
  } catch (e: any) {
    if (e.message?.includes("过于频繁")) throw e;
  }
}

async function renderToCanvas(element: HTMLElement): Promise<HTMLCanvasElement> {
  return html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    allowTaint: true,
  });
}

export async function exportToPng(
  element: HTMLElement,
  filename: string = "笔记"
): Promise<void> {
  await checkExportAllowed();
  const canvas = await renderToCanvas(element);
  const link = document.createElement("a");
  link.download = `${filename}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export async function exportToPdf(
  element: HTMLElement,
  filename: string = "笔记",
  format: "A4" | "A5" = "A4",
  orientation: "portrait" | "landscape" = "portrait"
): Promise<void> {
  await checkExportAllowed();
  const canvas = await renderToCanvas(element);
  const imgData = canvas.toDataURL("image/png");
  const pdfWidth = format === "A4" ? 210 : 148;

  const pdf = new jsPDF({ orientation, unit: "mm", format });
  const margin = 5;
  const imgWidth = pdfWidth - margin * 2;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  pdf.addImage(imgData, "PNG", margin, margin, imgWidth, imgHeight);
  pdf.save(`${filename}.pdf`);
}
