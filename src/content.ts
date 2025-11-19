console.log("[TaskLabs][Content] 🚀 Content script loaded.");

// Global error handler (catch async errors)
window.addEventListener("error", (e) => {
  console.error("[TaskLabs][Content] ❌ Global Error:", e.error || e.message);
});

// MAIN MESSAGE HANDLER

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  console.log(`[TaskLabs][Content] 📨 Message received: ${request.action}`);

  try {
    // HANDLER 1: GET IMAGES

    if (request.action === "GET_IMAGES") {
      console.log("[TaskLabs][Content] 🔎 Searching for images...");

      const imgs = Array.from(document.querySelectorAll("img"));

      console.log(
        "[TaskLabs][Content] 📸 Total <img> tags found:",
        imgs.length
      );

      const validImages = imgs
        .map((img) => img.src)
        .filter((src) => src && src.startsWith("http"));

      console.log(
        `[TaskLabs][Content] ✅ Valid images: ${validImages.length}`,
        validImages
      );

      sendResponse({ data: validImages });
      return true;
    }

    // HANDLER 2: GET TABLES

    if (request.action === "GET_TABLES") {
      console.log("[TaskLabs][Content] 🔎 Looking for <table> elements...");

      const tables = Array.from(document.querySelectorAll("table"));
      console.log(
        `[TaskLabs][Content] 🛠 Tables found: ${tables.length}`,
        tables
      );

      if (tables.length === 0) {
        console.warn("[TaskLabs][Content] ⚠ No tables found!");
        sendResponse({ data: [] });
        return true;
      }

      const csvList: string[] = [];

      tables.forEach((table, index) => {
        console.log(`[TaskLabs][Content] 🏗 Processing table ${index + 1}...`);

        let csv = `Table ${index + 1}\n`;

        const rows = Array.from(table.rows);
        console.log(
          `[TaskLabs][Content] 🔹 Rows in table ${index + 1}: ${rows.length}`
        );

        rows.forEach((row, rowIdx) => {
          const cells = Array.from(row.cells);

          console.log(
            `[TaskLabs][Content]   ➡ Row ${rowIdx + 1} cells:`,
            cells.length
          );

          const rowData = cells
            .map((cell) => {
              let text = (cell.innerText || "").trim();
              text = text.replace(/"/g, '""');
              text = text.replace(/(\r\n|\n|\r)/g, " "); // remove newlines

              return `"${text}"`;
            })
            .join(",");

          csv += rowData + "\n";
        });

        console.log(`[TaskLabs][Content] 📄 CSV for table ${index + 1}:`, csv);

        csvList.push(csv);
      });

      console.log(
        `[TaskLabs][Content] ✅ Total tables parsed: ${csvList.length}`
      );

      sendResponse({ data: csvList });
      return true;
    }
  } catch (error) {
    console.error("[TaskLabs][Content] 💥 Handler Error:", error);
    sendResponse({ data: [], error: "Internal Error" });
  }

  return true;
});
