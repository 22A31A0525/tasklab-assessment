import { useState } from "react";
import JSZip from "jszip";

function App() {
  const [status, setStatus] = useState("Ready");
  const [isProcessing, setIsProcessing] = useState(false);

  //  Get a clean filename for individual images inside the zip
  const getImageFilename = (url: string, index: number) => {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      const name = pathname.substring(pathname.lastIndexOf("/") + 1);

      return name.length > 0 && name.length < 50
        ? name
        : `image_${index + 1}.jpg`;
    } catch {
      return `image_${index + 1}.jpg`;
    }
  };

  // Extract domain name for the ZIP file (e.g., "google_com")
  const getDomainName = (tabUrl: string | undefined) => {
    if (!tabUrl) return "download";
    try {
      const hostname = new URL(tabUrl).hostname;
      // Remove 'www.' and replace dots with underscores
      return hostname.replace("www.", "").replace(/\./g, "_");
    } catch {
      return "download";
    }
  };

  const handleAction = (type: "IMAGES" | "TABLES") => {
    console.log(`[TaskLabs][Popup] 🖱️ User clicked: ${type}`);
    setStatus(`Scanning for ${type}...`);
    setIsProcessing(true);

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];

      if (!activeTab?.id) {
        setStatus("Error: No active tab.");
        setIsProcessing(false);
        return;
      }

      // Calculate the file name immediately based on the Tab URL
      const domain = getDomainName(activeTab.url);
      const zipFilename = `${domain}_${type.toLowerCase()}.zip`; // e.g. wikipedia_org_images.zip

      //  Send message to Content Script
      chrome.tabs.sendMessage(
        activeTab.id,
        { action: `GET_${type}` },
        async (response) => {
          if (
            chrome.runtime.lastError ||
            !response ||
            !response.data ||
            response.data.length === 0
          ) {
            setStatus(`No ${type.toLowerCase()} found.`);
            setIsProcessing(false);
            return;
          }

          const zip = new JSZip();

          if (type === "IMAGES") {
            const urls: string[] = response.data;
            setStatus(`Found ${urls.length} images. Zipping...`);

            const folder = zip.folder("images");
            let successCount = 0;

            await Promise.all(
              urls.map(async (url, index) => {
                try {
                  const imgData = await fetch(url).then((res) => res.blob());
                  const filename = getImageFilename(url, index);
                  folder?.file(filename, imgData);
                  successCount++;
                } catch (err) {
                  console.warn("Failed to fetch:", url);
                }
              })
            );

            if (successCount === 0) {
              setStatus("Failed to download any images.");
              setIsProcessing(false);
              return;
            }
          }

          //
          if (type === "TABLES") {
            const csvs: string[] = response.data;
            setStatus(`Found ${csvs.length} tables. Zipping...`);

            const folder = zip.folder("tables");

            csvs.forEach((csvContent, index) => {
              folder?.file(`table_${index + 1}.csv`, csvContent);
            });
          }

          // --- GENERATE & DOWNLOAD ---
          setStatus("Generating ZIP file...");
          const content = await zip.generateAsync({ type: "blob" });
          const zipUrl = URL.createObjectURL(content);

          console.log(`[TaskLabs] Saving as: ${zipFilename}`);

          chrome.downloads.download({
            url: zipUrl,
            filename: zipFilename,
            saveAs: true,
          });

          setStatus(`Done! Saved as ${zipFilename}`);
          setIsProcessing(false);
        }
      );
    });
  };

  return (
    <div className="p-4 w-64 bg-white text-gray-800 font-sans">
      <h1 className="text-lg font-bold mb-4 border-b pb-2 text-center">
        TaskLabs Scraper
      </h1>

      <div className="flex flex-col gap-3">
        <button
          onClick={() => handleAction("IMAGES")}
          disabled={isProcessing}
          className={`p-2 rounded text-white font-bold transition text-sm ${
            isProcessing
              ? "bg-gray-400 cursor-wait"
              : "bg-blue-600 hover:bg-blue-700 shadow-md"
          }`}
        >
          {isProcessing ? "Processing..." : "Download Images (.zip)"}
        </button>

        <button
          onClick={() => handleAction("TABLES")}
          disabled={isProcessing}
          className={`p-2 rounded text-white font-bold transition text-sm ${
            isProcessing
              ? "bg-gray-400 cursor-wait"
              : "bg-green-600 hover:bg-green-700 shadow-md"
          }`}
        >
          {isProcessing ? "Processing..." : "Download Tables (.zip)"}
        </button>
      </div>

      <div className="mt-4 p-2 bg-gray-50 text-xs border rounded h-16 overflow-hidden text-gray-600 flex items-center justify-center text-center">
        {status}
      </div>
    </div>
  );
}

export default App;
